module.exports = {
  apps: [
    {
      name: "dashboard-h23",
      script: "./server.js",
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: "300M",
      env: {
        NODE_ENV: "production",
        PORT: 3001
      }
    }
  ]
};
