FROM nginx:alpine

COPY index.html /usr/share/nginx/html/
COPY style.css /usr/share/nginx/html/
COPY app.js /usr/share/nginx/html/
COPY data.js /usr/share/nginx/html/
COPY manifest.json /usr/share/nginx/html/
COPY sw.js /usr/share/nginx/html/
COPY Mapa-Juwenalia.png /usr/share/nginx/html/
COPY icons/ /usr/share/nginx/html/icons/

COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 4000
