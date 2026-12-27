const pages = process.env.PAGES_BASE_PATH;
export default pages === undefined ? {} : { output: 'export', basePath: pages };
