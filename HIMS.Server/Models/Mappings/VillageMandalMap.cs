using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class VillageMandalMap : IEntityTypeConfiguration<VillageMandal>
{
    public void Configure(EntityTypeBuilder<VillageMandal> builder)
    {
        builder.ToTable("VillageMandalMaster", "dbo");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Id).HasColumnName("Id");
        builder.Property(x => x.Vilcode).HasColumnName("Vilcode");
        builder.Property(x => x.Vilname).HasColumnName("Vilname");
        builder.Property(x => x.ManName).HasColumnName("ManName");
        builder.Property(x => x.DisName).HasColumnName("DisName");
        builder.Property(x => x.StateName).HasColumnName("StateName");
        builder.Property(x => x.CountryName).HasColumnName("CountryName");
        builder.Property(x => x.Pincode).HasColumnName("Pincode");
        builder.Property(x => x.CreatedBy).HasColumnName("CreatedBy");
        builder.Property(x => x.CreatedOn).HasColumnName("CreatedOn");
        builder.Property(x => x.ModifiedBy).HasColumnName("ModifiedBy");
        builder.Property(x => x.ModifiedOn).HasColumnName("ModifiedOn");
    }
}
