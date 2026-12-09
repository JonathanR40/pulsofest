// ===========================================================
// karma.conf.cjs — Configuración del entorno de pruebas
//
// Karma   = el "corredor": abre Chrome, carga las pruebas y muestra resultados.
// Jasmine = el framework con el que se escriben las pruebas (describe, it, expect).
// Webpack + Babel = traducen TypeScript/JSX a JavaScript que Chrome entiende.
// Istanbul (babel-plugin-istanbul) = mide la COBERTURA de código.
//
// Es .cjs (CommonJS) porque el proyecto usa "type": "module" y Karma
// carga su configuración con require().
// ===========================================================
module.exports = function (config) {
  config.set({
    // Frameworks: jasmine para las pruebas y webpack para empaquetarlas
    frameworks: ['jasmine', 'webpack'],

    // Archivos de prueba: todo lo que termine en .spec.ts o .spec.tsx dentro de tests/
    // (dos patrones separados: con llaves {ts,tsx} algunas versiones de glob no entregan la fecha
    //  de modificación de los .tsx y Karma falla con "Cannot read properties of undefined (reading 'mtime')")
    files: [
      { pattern: 'tests/**/*.spec.ts', watched: false },
      { pattern: 'tests/**/*.spec.tsx', watched: false },
    ],

    // Antes de enviarlos al navegador, se procesan con webpack y se agregan sourcemaps
    preprocessors: {
      'tests/**/*.spec.ts': ['webpack', 'sourcemap'],
      'tests/**/*.spec.tsx': ['webpack', 'sourcemap'],
    },

    webpack: {
      mode: 'development',
      devtool: 'inline-source-map',
      resolve: {
        extensions: ['.tsx', '.ts', '.js'],
      },
      module: {
        rules: [
          {
            test: /\.[jt]sx?$/,
            exclude: /node_modules/,
            use: {
              loader: 'babel-loader',
              options: {
                babelrc: false,
                configFile: false,
                presets: [
                  ['@babel/preset-env', { targets: 'last 2 Chrome versions' }],
                  ['@babel/preset-react', { runtime: 'automatic' }], // JSX sin importar React
                  ['@babel/preset-typescript', { onlyRemoveTypeImports: true }],
                ],
                // Istanbul "instrumenta" el código de src/ para saber qué líneas se ejecutaron
                plugins: [
                  ['istanbul', { include: ['src/**'], exclude: ['tests/**', 'src/main.tsx'] }],
                ],
              },
            },
          },
        ],
      },
    },

    // Reportes: progreso en consola + cobertura
    reporters: ['progress', 'coverage'],
    coverageReporter: {
      dir: 'coverage',
      reporters: [
        { type: 'html', subdir: 'html' }, // abre coverage/html/index.html en el navegador
        { type: 'text-summary' }, // resumen en la terminal
        { type: 'lcovonly', subdir: '.' },
      ],
    },

    client: {
      jasmine: { random: false }, // las pruebas corren siempre en el mismo orden
    },

    // Chrome sin ventana. Si Karma no encuentra Chrome, define la variable CHROME_BIN.
    // ChromeHeadlessSinSandbox sirve en Linux/Docker/CI, donde Chrome corre como root.
    browsers: ['ChromeHeadless'],
    customLaunchers: {
      ChromeHeadlessSinSandbox: { base: 'ChromeHeadless', flags: ['--no-sandbox'] },
    },
    browserNoActivityTimeout: 60000,
    singleRun: false,
  })
}
