module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
      "nativewind/babel",
<<<<<<< HEAD
    ],
    plugins: [
=======
    ],    plugins: [
>>>>>>> cb58f6e (latest)
      ["module:react-native-dotenv", {
        "moduleName": "@env",
        "path": ".env",
        "blacklist": null,
        "whitelist": null,
        "safe": false,
        "allowUndefined": true
<<<<<<< HEAD
      }]
=======
      }],
      'react-native-reanimated/plugin'
>>>>>>> cb58f6e (latest)
    ]
  };
};