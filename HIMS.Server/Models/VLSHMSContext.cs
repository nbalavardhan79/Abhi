using HIMS.Server.Models.Mappings;
using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using System;
using System.IO;

namespace HIMS.Server.Models;

public class VLSHMSContext : DbContext
{
    public VLSHMSContext()
    {
    }

    public VLSHMSContext(DbContextOptions<VLSHMSContext> options) : base(options)
    {
    }

    public DbSet<Users> Users { get; set; }
    public DbSet<UserModuleMaster> UserModuleMaster { get; set; }
    public DbSet<SerMast> SerMast { get; set; }
    public DbSet<FloorTypeMaster> FloorTypeMaster { get; set; }
    public DbSet<HospRoom> HospRoom { get; set; }
    public DbSet<InPat> InPat { get; set; }
    public DbSet<DeptMast> DeptMast { get; set; }
    public DbSet<PatReg> PatReg { get; set; }
    public DbSet<GenderMaster> GenderMaster { get; set; }
    public DbSet<MenuManagementMaster> MenuManagementMaster { get; set; }
    public DbSet<EmpComp> EmpComp { get; set; }
    public DbSet<OutPat> OutPat { get; set; }
    public DbSet<MenuManagementDetail> MenuManagementDetail { get; set; }
    public DbSet<Prefix> Prefix { get; set; }
    public DbSet<Category> CategoryMaster { get; set; }
    public DbSet<VillageMandal> VillageMaster { get; set; }
    public DbSet<ReferralMaster> ReferralMasters { get; set; }
    public DbSet<SequenceGenerator> SequenceGenerators { get; set; }
    public DbSet<FeeRept> FeeRepts { get; set; }
    public DbSet<ZonalInf> ZonalInfs { get; set; }
    public DbSet<DbMast> DbMasts { get; set; }
    public DbSet<Packages> Packages { get; set; }
    public DbSet<PatCat> PatCat { get; set; }
    public DbSet<FinYear> FinYears { get; set; }
    public DbSet<SequenceGeneratorResetHistory> SequenceResetLogs { get; set; }
    public DbSet<LbMast> LbMast { get; set; }

    protected override void OnConfiguring(DbContextOptionsBuilder optionsBuilder)
    {
        if (optionsBuilder.IsConfigured)
        {
            return;
        }

        var configuration = new ConfigurationBuilder()
            .SetBasePath(ResolveConfigurationBasePath())
            .AddJsonFile("appsettings.json", optional: false, reloadOnChange: false)
            .AddJsonFile("appsettings.Development.json", optional: true, reloadOnChange: false)
            .Build();

        var connectionString = configuration.GetConnectionString("DefaultConnection");
        if (string.IsNullOrWhiteSpace(connectionString))
        {
            throw new InvalidOperationException("Connection string 'DefaultConnection' was not found in appsettings.json.");
        }

        optionsBuilder.UseSqlServer(connectionString);
    }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);
        modelBuilder.ApplyConfiguration(new UsersMap());
        modelBuilder.ApplyConfiguration(new UserModuleMasterMap());
        modelBuilder.ApplyConfiguration(new SerMastMap());
        modelBuilder.ApplyConfiguration(new FloorTypeMasterMap());
        modelBuilder.ApplyConfiguration(new HospRoomMap());
        modelBuilder.ApplyConfiguration(new InPatMap());
        modelBuilder.ApplyConfiguration(new DeptMastMap());
        modelBuilder.ApplyConfiguration(new PatRegMap());
        modelBuilder.ApplyConfiguration(new GenderMasterMap());
        modelBuilder.ApplyConfiguration(new MenuManagementMasterMap());
        modelBuilder.ApplyConfiguration(new EmpCompMap());
        modelBuilder.ApplyConfiguration(new OutPatMap());
        modelBuilder.ApplyConfiguration(new MenuManagementDetailMap());
        modelBuilder.ApplyConfiguration(new PrefixMap());
        modelBuilder.ApplyConfiguration(new CategoryMap());
        modelBuilder.ApplyConfiguration(new VillageMandalMap());
        modelBuilder.ApplyConfiguration(new EmpCompMap());
        modelBuilder.ApplyConfiguration(new OutPatMap());
        modelBuilder.ApplyConfiguration(new ReferralMasterMap());
        modelBuilder.ApplyConfiguration(new SequenceGeneratorMap());
        modelBuilder.ApplyConfiguration(new FeeReptMap());
        modelBuilder.ApplyConfiguration(new ZonalInfMap());
        modelBuilder.ApplyConfiguration(new DbMastMap());
        modelBuilder.ApplyConfiguration(new PatCatMap());
        modelBuilder.ApplyConfiguration(new FinYearMap());
        modelBuilder.ApplyConfiguration(new PackagesMap());
        modelBuilder.ApplyConfiguration(new SeqLogMap());
        modelBuilder.ApplyConfiguration(new LbMastMap());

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
