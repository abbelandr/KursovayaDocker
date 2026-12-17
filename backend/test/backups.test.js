"use strict";

// Модульные тесты backend CloudBackup (используются на этапе Backend tests).
const chai = require("chai");
const chaiHttp = require("chai-http");
const sinon = require("sinon");

chai.use(chaiHttp);
const expect = chai.expect;

// Подменяем репозиторий, чтобы не зависеть от реальной БД на этапе CI.
const repo = require("../src/repository");
const stubbed = {
  listBackups: sinon.stub(repo, "listBackups"),
  getBackupById: sinon.stub(repo, "getBackupById"),
  createBackup: sinon.stub(repo, "createBackup"),
  updateStatus: sinon.stub(repo, "updateStatus"),
};

// Создаём приложение напрямую из server.js, но без запуска listen.
// Для этого экспортируем приложение через небольшой хак:
// перехватываем app.listen, поэтому создаём сервер вручную.
const express = require("express");
const cors = require("cors");
const buildsRouter = require("../src/routes/backups");

function buildApp() {
  const app = express();
  app.use(cors());
  app.use(express.json());
  app.get("/health", (req, res) => res.json({ status: "ok" }));
  app.get("/api/health", (req, res) => res.json({ status: "ok" }));
  app.use("/api", buildsRouter);
  return app;
}

describe("CloudBackup backend — health", () => {
  let app;
  before(() => { app = buildApp(); });

  it("GET /health возвращает ok", (done) => {
    chai.request(app).get("/health").end((err, res) => {
      expect(res).to.have.status(200);
      expect(res.body.status).to.equal("ok");
      done();
    });
  });

  it("GET /api/health возвращает ok", (done) => {
    chai.request(app).get("/api/health").end((err, res) => {
      expect(res).to.have.status(200);
      expect(res.body.status).to.equal("ok");
      done();
    });
  });
});

describe("CloudBackup backend — /api/backups", () => {
  let app;
  before(() => { app = buildApp(); });
  afterEach(() => sinon.resetHistory());

  it("GET /api/backups возвращает список", (done) => {
    stubbed.listBackups.resolves([{ id: 1, status: "passed" }]);
    chai.request(app).get("/api/backups").end((err, res) => {
      expect(res).to.have.status(200);
      expect(res.body).to.be.an("array");
      expect(res.body[0].id).to.equal(1);
      done();
    });
  });

  it("POST /api/backups возвращает 400 без обязательных полей", (done) => {
    chai.request(app).post("/api/backups").send({}).end((err, res) => {
      expect(res).to.have.status(400);
      done();
    });
  });

  it("POST /api/backups создаёт запись", (done) => {
    stubbed.createBackup.resolves({
      id: 7, backup_id: "bk-001", source: "files://data",
      target: "s3://backups", status: "running"
    });
    chai.request(app).post("/api/backups")
      .send({ backup_id: "bk-001", source: "files://data", target: "s3://backups" })
      .end((err, res) => {
        expect(res).to.have.status(201);
        expect(res.body.id).to.equal(7);
        expect(res.body.status).to.equal("running");
        done();
      });
  });

  it("PATCH /api/backups/:id/status отклоняет некорректный статус", (done) => {
    chai.request(app).patch("/api/backups/1/status").send({ status: "weird" })
      .end((err, res) => {
        expect(res).to.have.status(400);
        done();
      });
  });

  it("PATCH /api/backups/:id/status обновляет статус", (done) => {
    stubbed.updateStatus.resolves({ id: 1, status: "passed" });
    chai.request(app).patch("/api/backups/1/status").send({ status: "passed" })
      .end((err, res) => {
        expect(res).to.have.status(200);
        expect(res.body.status).to.equal("passed");
        done();
      });
  });
});
