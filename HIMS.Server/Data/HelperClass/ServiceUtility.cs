using Microsoft.Extensions.Configuration;

namespace HIMS.Server.Data.HelperClass
{
    public static class ServiceUtility
    {
        public static string GetConnectionString(string connectionStringName)
        {
            var configuration = new ConfigurationBuilder()
                .SetBasePath(ResolveConfigurationBasePath())
                .AddJsonFile("appsettings.json", optional: false, reloadOnChange: false)
                .AddJsonFile("appsettings.Development.json", optional: true, reloadOnChange: false)
                .Build();

            var connectionString = configuration.GetConnectionString(connectionStringName)
                ?? configuration.GetConnectionString("DefaultConnection");

            if (string.IsNullOrWhiteSpace(connectionString))
            {
                throw new InvalidOperationException($"Connection string '{connectionStringName}' was not found in appsettings.json.");
            }

            return connectionString;
        }

        private static string ResolveConfigurationBasePath()
        {
            var basePath = AppContext.BaseDirectory;
            if (File.Exists(Path.Combine(basePath, "appsettings.json")))
            {
                return basePath;
            }

            var currentDirectory = Directory.GetCurrentDirectory();
            if (File.Exists(Path.Combine(currentDirectory, "appsettings.json")))
            {
                return currentDirectory;
            }

            throw new FileNotFoundException("Could not locate appsettings.json for database configuration.");
        }
    }
}
