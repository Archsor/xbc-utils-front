#!/usr/bin/env bash

# jenkins 脚本文件

set -e # 报错不继续执行

export TEMP_DIR=/cache/${CI_PROJECT_NAME}-${CI_PROJECT_ID}-${CI_COMMIT_REF_NAME}-front

export PROGRESS=none # 节约内存

if [ -z "$PKG_Management" ]; then

  if  [[ -f "pnpm-lock.yaml" ]] ;then
    export LOCK_FILE=pnpm-lock.yaml
    export PKG_Management=pnpm
  else
    export LOCK_FILE=yarn.lock
    export PKG_Management=yarn
  fi

fi


if [ ! -d "$TEMP_DIR" ] ;then
  mkdir -p $TEMP_DIR
fi

export REQUIRE_RE_NPM_INSTALL=false
export YARN_LOCK_CHANGE_LOG=""
if [ -f "$TEMP_DIR/.last_build_parent_git_head" ]; then
  export LAST_BUILD_PARENT_GIT_HEAD=`cat $TEMP_DIR/.last_build_parent_git_head` # 获取上一次 build 父项目时的 提交代码版本
  export CURRENT_GIT_HEAD=`git log -1 --pretty=format:"%H"` # 获取当前提交代码版本
  export YARN_LOCK_CHANGE_LOG=`git diff $LAST_BUILD_PARENT_GIT_HEAD $CURRENT_GIT_HEAD  --shortstat -- $LOCK_FILE` # 对比两次提交版本中的 $LOCK_FILE 是否变化
  if [[ -n "$YARN_LOCK_CHANGE_LOG" ]] ;then # 如果 $LOCK_FILE 发生变化, 需要更新缓存。
    echo -e "gitlab-ci -- $LOCK_FILE 发生变化, 需要清除之前编译时留下来的缓存。\n\t $YARN_LOCK_CHANGE_LOG"
    export REQUIRE_RE_NPM_INSTALL=true
  fi
else
  export REQUIRE_RE_NPM_INSTALL=true
fi
if  [[ $REQUIRE_RE_NPM_INSTALL =~ "true" ]] ;then
  rm -rf node_modules
  $PKG_Management install
  echo `git log -1 --pretty=format:"%H"` > $TEMP_DIR/.last_build_parent_git_head  # 保存当前 build 父项目时的 提交代码版本
else
  if [ -f "$TEMP_DIR/node_modules.tar.gz" ]; then tar -zxf $TEMP_DIR/node_modules.tar.gz; fi
fi

if [ -f "$TEMP_DIR/dist.tar.gz" ]; then tar -zxf $TEMP_DIR/dist.tar.gz; fi


IS_UPDATE_TRANSPILE_CACHE=`UMI_ENV=prod NODE_ENV=production SKIP_NO_CHANGE_MODULE=true node ./node_modules/umi/bin/umi.js hzero-transpile --common | grep "update transpile cache"` || echo

[[ ! -z "$IS_UPDATE_TRANSPILE_CACHE" ]] && export IS_UPDATE_TRANSPILE_CACHE=false || export IS_UPDATE_TRANSPILE_CACHE=true

echo "编译子模块"
# 编译子模块
WEBPACK_FS_CACHE=none UMI_ENV=prod SKIP_NO_CHANGE_MODULE=${IS_UPDATE_TRANSPILE_CACHE} BUILD_DIST_PATH=./dist NODE_PROFILE=production node ./node_modules/umi/bin/umi.js hzero-build --only-build-micro --all-packages

echo "编译 父模块"
# 编译父模块
UMI_ENV=prod SKIP_NO_CHANGE_MODULE=true SKIP_BUILD_CMF=true BUILD_DIST_PATH=./dist NODE_PROFILE=production node ./node_modules/umi/bin/umi.js hzero-build --only-build-parent

echo "编译 CMF"
# 编译 CMF 联邦共享缓存 这里包含了 hzero-fornt ued 相关依赖
UMI_ENV=prod SKIP_NO_CHANGE_MODULE=true BUILD_DIST_PATH=./dist NODE_PROFILE=production node ./node_modules/umi/bin/umi.js hb-cmf

tar -zcf $TEMP_DIR/dist.tar.gz ./dist
tar -zcf $TEMP_DIR/node_modules.tar.gz ./node_modules