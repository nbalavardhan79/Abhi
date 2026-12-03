using HIMS.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class PatCatMap : IEntityTypeConfiguration<PatCat>
{
    public void Configure(EntityTypeBuilder<PatCat> builder)
    {
        builder.ToTable("PAT_CAT", "dbo");
        builder.HasNoKey();

        builder.Property(x => x.PCCODE).HasColumnName("PC_CODE").HasMaxLength(50);
        builder.Property(x => x.PCNAME).HasColumnName("PC_NAME").HasMaxLength(60);
        builder.Property(x => x.DISCP).HasColumnName("DISC_P").HasColumnType("money");
        builder.Property(x => x.CONPER).HasColumnName("CON_PER").HasMaxLength(50);
        builder.Property(x => x.SERRATE).HasColumnName("SER_RATE").HasMaxLength(50);
        builder.Property(x => x.PCTELPH).HasColumnName("PC_TELPH").HasMaxLength(50);
        builder.Property(x => x.USERID).HasColumnName("USER_ID").HasMaxLength(50);
        builder.Property(x => x.TTIME).HasColumnName("T_TIME").HasMaxLength(50);
        builder.Property(x => x.TDT).HasColumnName("T_DT").HasColumnType("datetime");
        builder.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
        builder.Property(x => x.createdon).HasColumnName("createdon").HasColumnType("datetime");
    }
}

