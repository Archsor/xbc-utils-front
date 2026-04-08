#!/bin/bash

set +e
set -x

C_PWD=`pwd`

cd /usr/share/nginx/html

export TIME_ID=`date +%s`

# 变更部署id

sed -i "s#BUILD_BUILD_ENV_ID#$TIME_ID#g" ./packages/microConfig.json
sed -i "s#BUILD_BUILD_ENV_ID#$TIME_ID#g" ./index.html
sed -i "s#BUILD_PACKAGE_PUBLIC_URL#$BUILD_PACKAGE_PUBLIC_URL#g" ./index.html
sed -i "s#/BUILD_PUBLIC_URL/#${BUILD_PUBLIC_URL:-/}#g" ./index.html
sed -i "s#/BUILD_BASE_PATH/#${BUILD_BASE_PATH:-/}#g" ./index.html
sed -i "s#BUILD_API_HOST#$BUILD_API_HOST#g" ./index.html
sed -i "s#BUILD_ENV_NAME#$BUILD_ENV_NAME#g" ./index.html
sed -i "s#BUILD_PLATFORM_VERSION#$BUILD_PLATFORM_VERSION#g" ./index.html
sed -i "s#BUILD_WEBSOCKET_HOST#$BUILD_WEBSOCKET_HOST#g" ./index.html
sed -i "s#BUILD_CLIENT_ID#$BUILD_CLIENT_ID#g" ./index.html
sed -i "s#BUILD_BAIDU_MAP_AK#$BUILD_BAIDU_MAP_AK#g" ./index.html
sed -i "s#BUILD_HISTORY_ENABLE#$BUILD_HISTORY_ENABLE#g" ./index.html
sed -i "s#BUILD_TOP_MENU_LABELS#$BUILD_TOP_MENU_LABELS#g" ./index.html
sed -i "s#BUILD_TOP_MENU_UNION_LABEL#$BUILD_TOP_MENU_UNION_LABEL#g" ./index.html
sed -i "s#BUILD_IM_WEBSOCKET_HOST#$BUILD_IM_WEBSOCKET_HOST#g" ./index.html
sed -i "s#BUILD_DGC_WEBSOCKET_HOST#$BUILD_DGC_WEBSOCKET_HOST#g" ./index.html
sed -i "s#BUILD_AIGC_HOST#$BUILD_AIGC_HOST#g" ./index.html
sed -i "s#BUILD_AIGC_WEBSOCKET_HOST#$BUILD_AIGC_WEBSOCKET_HOST#g" ./index.html
sed -i "s#BUILD_AIGC_STORAGE_CODE#$BUILD_AIGC_STORAGE_CODE#g" ./index.html
sed -i "s#BUILD_CUSTOMIZE_ICON_NAME#$BUILD_CUSTOMIZE_ICON_NAME#g" ./index.html

# 检查变量是否存在且不以 '/' 开头
if [ -n "$BUILD_PUBLIC_URL" ] && [ "${BUILD_PUBLIC_URL:0:1}" != "/" ]; then
  sed -i "s|<script src=\"/|<script src=\"|g" ./index.html
else
  sed -i "s|<script src=\"/|<script src=\"${BUILD_PUBLIC_URL:-/}|g" ./index.html
  sed -i "s|<img id=\"loading-png\" src=\"/|<img id=\"loading-png\" src=\"${BUILD_PUBLIC_URL:-/}|g" ./index.html
  sed -i "s|<link rel=\"stylesheet\" href=\"/|<link rel=\"stylesheet\" href=\"${BUILD_PUBLIC_URL:-/}|g" ./index.html
fi

# 如果图片 hzero-ui icon 无法访问外网字体文件， 需要注释掉下面的注释
# find ./packages/hzero_front -name '*.css' | xargs sed -i "s#/BUILD_PUBLIC_URL/#${BUILD_PUBLIC_URL:-/}#g" || echo replace error

cd $C_PWD

echo 'replace complete!'
