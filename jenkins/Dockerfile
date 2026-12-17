FROM jenkins/jenkins:lts-jdk17

# Установка плагинов: Docker Pipeline, Git, Credentials, Stage View.
COPY plugins.txt /usr/share/jenkins/ref/plugins.txt
RUN jenkins-plugin-cli --plugin-file /usr/share/jenkins/ref/plugins.txt

# Подготовка каталога workspace.
USER root
RUN mkdir -p /workspace && chown -R jenkins:jenkins /workspace
USER jenkins
