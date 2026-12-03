using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings
{
    public class PrefixMap : IEntityTypeConfiguration<Prefix>
    {
        public void Configure(EntityTypeBuilder<Prefix> builder)
        {
            builder.HasNoKey();
            builder.ToTable("PrefixMaster", "dbo");

            builder.Property(x => x.Id).HasColumnName("Id");
            builder.Property(x => x.PrefixName).HasColumnName("PrefixName");
            builder.Property(x => x.GenderMapping).HasColumnName("GenderMapping");
            builder.Property(x => x.IsActive).HasColumnName("IsActive");
            builder.Property(x => x.CreatedBy).HasColumnName("CreatedBy");
            builder.Property(x => x.CreatedOn).HasColumnName("CreatedOn");
            builder.Property(x => x.ModifiedBy).HasColumnName("ModifiedBy");
            builder.Property(x => x.ModifiedOn).HasColumnName("ModifiedOn");
        }
    }
}
