const fs = require('fs');
const path = require('path');

const parentPackageJson = require('./package.json');

const readPackage = (packageJson) => {
  if(packageJson.name === parentPackageJson.name) {
    const packagesDir = path.join(__dirname, 'packages');
    if(!fs.existsSync(path.join(__dirname, 'packages'))) {
      return packageJson;
    }

    packageJson.dependencies = {
      ...packageJson.dependencies,
    };
    fs.readdirSync(path.join(__dirname, 'packages')).forEach(packageName => {
      const packaegJsonPath = path.join(__dirname, 'packages', packageName, 'package.json' );
      if(fs.existsSync(packaegJsonPath)) {
        const pkg = require(packaegJsonPath);
        packageJson.dependencies[pkg.name] = "workspace:*";
      }
    });
  }
  return packageJson;
}

/* eslint-disable no-param-reassign */
module.exports = {
  hooks: {
    readPackage,
  },
};