# distributed-nginx 源码: https://github.com/yunqiangwu/distributed-nginx
FROM registry.choerodon.com.cn/hzero-fe-public/distributed-nginx:1.24.0

COPY dist /usr/share/nginx/html
COPY docker/enterpoint.sh /docker-entrypoint.d/enterpoint.sh
COPY docker/nginxproxy.conf /etc/nginx/conf.d/micro-config.d/
RUN chmod +x /docker-entrypoint.d/enterpoint.sh
