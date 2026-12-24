/**
 * Completa o app.json só na demonstração do portfólio (`yarn build:demo`): o site hospeda o app
 * dentro de uma pasta, então ele precisa do caminho base e de uma página só.
 */
module.exports = ({ config }) => {
    const baseUrl = process.env.DEMO_BASE_URL
    if (!baseUrl) return config

    return {
        ...config,
        name: "Marketplace",
        web: { ...config.web, output: "single", lang: "pt-BR" },
        experiments: { ...config.experiments, baseUrl },
    }
}
