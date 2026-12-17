FROM nginx:1.27-alpine

# Раздаём статику frontend. Проксируется через сервис proxy.
COPY index.html /usr/share/nginx/html/index.html

EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
