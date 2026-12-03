using HIMS.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class GenderMasterMap : IEntityTypeConfiguration<GenderMaster>
{
    public void Configure(EntityTypeBuilder<GenderMaster> builder)
    {
        builder.ToTable("GenderMaster", "dbo");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Id).HasColumnName("Id");
        builder.Property(x => x.GenderShortName).HasColumnName("GenderShortName").HasMaxLength(50);
        builder.Property(x => x.GenderName).HasColumnName("GenderName").HasMaxLength(50);
        builder.Property(x => x.GenderType).HasColumnName("GenderType").HasMaxLength(50);
        builder.Property(x => x.IsActive).HasColumnName("IsActive");
        builder.Property(x => x.CreatedBy).HasColumnName("CreatedBy");
        builder.Property(x => x.CreatedOn).HasColumnName("CreatedOn").HasColumnType("datetime");
        builder.Property(x => x.ModifiedBy).HasColumnName("ModifiedBy");
        builder.Property(x => x.ModifiedOn).HasColumnName("ModifiedOn").HasColumnType("datetime");
    }
}
