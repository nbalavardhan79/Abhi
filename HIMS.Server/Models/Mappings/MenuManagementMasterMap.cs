using HIMS.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class MenuManagementMasterMap : IEntityTypeConfiguration<MenuManagementMaster>
{
    public void Configure(EntityTypeBuilder<MenuManagementMaster> builder)
    {
        builder.ToTable("MenuManagementMaster", "dbo");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Id).HasColumnName("Id");
        builder.Property(x => x.ParentId).HasColumnName("ParentId");
        builder.Property(x => x.MenuIconStyle).HasColumnName("MenuIconStyle").HasMaxLength(100);
        builder.Property(x => x.MenuName).HasColumnName("MenuName").HasMaxLength(500);
        builder.Property(x => x.GlobalMenuName).HasColumnName("GlobalMenuName").HasMaxLength(500);
        builder.Property(x => x.MenuSeqNo).HasColumnName("MenuSeqNo");
        builder.Property(x => x.MenuUrl).HasColumnName("MenuURL").HasMaxLength(1000);
        builder.Property(x => x.MenuModuleType).HasColumnName("MenuModuleType");
        builder.Property(x => x.MenuColumnType).HasColumnName("MenuColumnType");
        builder.Property(x => x.IsActive).HasColumnName("IsActive");
        builder.Property(x => x.CreatedBy).HasColumnName("CreatedBy");
        builder.Property(x => x.CreatedOn).HasColumnName("CreatedOn").HasColumnType("datetime");
        builder.Property(x => x.ModifiedBy).HasColumnName("ModifiedBy");
        builder.Property(x => x.ModifiedOn).HasColumnName("ModifiedOn").HasColumnType("datetime");
    }
}
