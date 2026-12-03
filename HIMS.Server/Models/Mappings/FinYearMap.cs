using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class FinYearMap : IEntityTypeConfiguration<FinYear>
{
    public void Configure(EntityTypeBuilder<FinYear> builder)
    {
        builder.ToTable("fin_year", "dbo");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Id).HasColumnName("id");
        builder.Property(x => x.Code).HasColumnName("CODE");
        builder.Property(x => x.Frdt).HasColumnName("FRDT");
        builder.Property(x => x.Todt).HasColumnName("TODT");
        builder.Property(x => x.CreatedOn).HasColumnName("createdon");
    }
}
