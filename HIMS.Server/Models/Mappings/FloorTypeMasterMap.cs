using HIMS.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class FloorTypeMasterMap : IEntityTypeConfiguration<FloorTypeMaster>
{
    public void Configure(EntityTypeBuilder<FloorTypeMaster> builder)
    {
        builder.ToTable("FloorTypeMaster", "dbo");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Id).HasColumnName("Id");
        builder.Property(x => x.FloorNo).HasColumnName("FloorNo");
        builder.Property(x => x.FloorNoCardinal).HasColumnName("FloorNoCardinal");
        builder.Property(x => x.FloorNoOrdinal).HasColumnName("FloorNoOrdinal");
        builder.Property(x => x.SeqNo).HasColumnName("SeqNo");
        builder.Property(x => x.IsActive).HasColumnName("IsActive");
        builder.Property(x => x.CreatedBy).HasColumnName("CreatedBy");
        builder.Property(x => x.CreatedOn).HasColumnName("CreatedOn");
        builder.Property(x => x.ModifiedBy).HasColumnName("ModifiedBy");
        builder.Property(x => x.ModifiedOn).HasColumnName("ModifiedOn");
    }
}



