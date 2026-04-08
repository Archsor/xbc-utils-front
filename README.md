# umi project

## Getting Started

Install dependencies,

```bash
$ yarn
```

Start the dev server,

```bash
$ yarn start
```

## 选配常见问题

安装选配生成项目的依赖，发现安装依赖报错，例如：

![Alt text](docs/question1.png)

react-designer缺少@babel/plugin-proposal-class-properties依赖定义，子模块中又使用了react-designer，导致依赖安装报错。

**解决方案**：

在父工程中packages.json中添加 @babel/plugin-proposal-class-properties 这个依赖，重新安装依赖即可。
类似的依赖缺失均可通过添加依赖再重新安装去解决。
