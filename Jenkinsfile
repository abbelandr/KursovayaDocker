// Jenkinsfile — конвейер CloudBackup-Pipeline.
// Описание этапов приведено в курсовой работе (таблица 5, рисунок 11).

pipeline {
    agent any

    options {
        timestamps()
        disableConcurrentBuilds()
        timeout(time: 30, unit: 'MINUTES')
    }

    environment {
        BACKEND_URL          = 'http://backend:3000'
        JENKINS_API_TOKEN    = credentials('jenkins-api-token')
        CLOUDBACKUP_BUILD_ID = ''
    }

    stages {

        stage('Register backup in MySQL') {
            steps {
                sh '''
                    set -e
                    PAYLOAD=$(cat <<JSON
{"backup_id":"bk-${BUILD_TIMESTAMP}-${BUILD_NUMBER}",
 "source":"ci/cd-pipeline",
 "target":"s3://backups",
 "commit_sha":"${GIT_COMMIT:-unknown}"}
JSON
)
                    RESP=$(curl -s -X POST "${BACKEND_URL}/api/backups" \
                        -H "Content-Type: application/json" \
                        -H "X-Jenkins-Token: ${JENKINS_API_TOKEN}" \
                        -d "${PAYLOAD}")
                    echo "${RESP}"
                    CLOUDBACKUP_BUILD_ID=$(echo "${RESP}" | sed -n 's/.*"id":\\([0-9]*\\).*/\\1/p')
                    echo "Зарегистрирована сборка id=${CLOUDBACKUP_BUILD_ID}"
                    echo "${CLOUDBACKUP_BUILD_ID}" > build_id.txt
                '''
            }
        }

        stage('Check environment') {
            steps {
                sh '''
                    set -e
                    test -f docker-compose.yml
                    test -f docker-stack.yml
                    test -f backend/package.json
                    test -f worker/entrypoint.sh
                    docker version
                    echo "Окружение и файлы проекта доступны."
                '''
            }
        }

        stage('Backend tests') {
            steps {
                sh '''
                    set -e
                    docker build -f backend/Dockerfile.ci \
                        -t cb-backend-test:latest backend
                    docker run --rm cb-backend-test:latest
                '''
            }
        }

        stage('Build Docker images') {
            steps {
                sh '''
                    set -e
                    docker build -t cloudbackup-adminer:latest  adminer
                    docker build -t cloudbackup-backend:latest   backend
                    docker build -t cloudbackup-db:latest         db
                    docker build -t cloudbackup-frontend:latest   frontend
                    docker build -t cloudbackup-proxy:latest       proxy
                    docker build -t cloudbackup-worker:latest      worker
                '''
            }
        }

        stage('Worker tests') {
            steps {
                sh '''
                    set -e
                    # Проверка наличия restic в образе worker
                    docker run --rm cloudbackup-worker:latest restic version
                    # Сухой прогон резервного копирования
                    docker run --rm \
                        -e RESTIC_PASSWORD=testrepo \
                        -e BACKUP_TARGET=/tmp/repo \
                        -e BACKUP_SOURCES=/data \
                        -v "$(pwd)/worker/test-data:/data:ro" \
                        cloudbackup-worker:latest \
                        sh -c "restic init --repo /tmp/repo && \
                               restic backup --repo /tmp/repo /data --dry-run"
                '''
            }
        }

        stage('Smoke tests') {
            steps {
                sh '''
                    set -e
                    docker run --rm curlimages/curl:8.12.1 \
                        --fail --retry 5 --retry-delay 3 \
                        http://host.docker.internal/health
                    docker run --rm curlimages/curl:8.12.1 \
                        --fail --retry 5 --retry-delay 3 \
                        http://host.docker.internal/api/backups
                '''
            }
        }
    }

    post {
        success {
            sh '''
                set -e
                ID=$(cat build_id.txt 2>/dev/null || echo "")
                if [ -n "${ID}" ]; then
                    curl -s -X PATCH "${BACKEND_URL}/api/backups/${ID}/status" \
                        -H "Content-Type: application/json" \
                        -H "X-Jenkins-Token: ${JENKINS_API_TOKEN}" \
                        -d '{"status":"passed"}'
                    echo "Сборка ${ID}: passed"
                fi
            '''
            archiveArtifacts artifacts: 'backup-artifacts/*', allowEmptyArchive: true
            echo 'CloudBackup Pipeline завершён успешно.'
        }
        failure {
            sh '''
                set -e
                ID=$(cat build_id.txt 2>/dev/null || echo "")
                if [ -n "${ID}" ]; then
                    curl -s -X PATCH "${BACKEND_URL}/api/backups/${ID}/status" \
                        -H "Content-Type: application/json" \
                        -H "X-Jenkins-Token: ${JENKINS_API_TOKEN}" \
                        -d '{"status":"failed"}'
                    echo "Сборка ${ID}: failed"
                fi
            '''
            echo 'CloudBackup Pipeline завершился с ошибкой.'
        }
        always {
            echo 'Выполнение конвейера завершено.'
        }
    }
}
