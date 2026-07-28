module.exports = {
  packagerConfig: {
    name: "Cube Lab",
    executableName: "Cube Lab",
    appBundleId: "com.yqx.cubelab",
    asar: true,
  },
  makers: [
    {
      name: "@electron-forge/maker-dmg",
      platforms: ["darwin"],
      config: {
        name: "Cube Lab",
        format: "ULFO",
      },
    },
    {
      name: "@electron-forge/maker-zip",
      platforms: ["darwin"],
    },
  ],
};
