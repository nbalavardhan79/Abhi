using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using HIMS.Server.Models;

namespace HIMS.Server.Models.Mappings
{
    public class ZonalInfMap : IEntityTypeConfiguration<ZonalInf>
    {
        public void Configure(EntityTypeBuilder<ZonalInf> builder)
        {
            builder.ToTable("ZONE_INF", "dbo");

            builder.HasKey(x => x.id);

            builder.Property(x => x.Z_CODE).HasColumnName("Z_CODE");
            builder.Property(x => x.Z_NAME).HasColumnName("Z_NAME");
            builder.Property(x => x.Z_STATE).HasColumnName("Z_STATE");
            builder.Property(x => x.Z_DESC).HasColumnName("Z_DESC");
            builder.Property(x => x.Z_PREFIX).HasColumnName("Z_PREFIX");
            builder.Property(x => x.Z_SUPID).HasColumnName("Z_SUPID");

            builder.Property(x => x.Z_ADD1).HasColumnName("Z_ADD1");
            builder.Property(x => x.Z_ADD2).HasColumnName("Z_ADD2");
            builder.Property(x => x.Z_ADD3).HasColumnName("Z_ADD3");
            builder.Property(x => x.Z_ADD4).HasColumnName("Z_ADD4");

            builder.Property(x => x.Z_LST_P).HasColumnName("Z_LST_P");
            builder.Property(x => x.Z_CST_P).HasColumnName("Z_CST_P");

            builder.Property(x => x.Z_TIN).HasColumnName("Z_TIN");
            builder.Property(x => x.Z_LST).HasColumnName("Z_LST");
            builder.Property(x => x.Z_CST).HasColumnName("Z_CST");

            builder.Property(x => x.Z_DLNO1).HasColumnName("Z_DLNO1");
            builder.Property(x => x.Z_DLNO2).HasColumnName("Z_DLNO2");

            builder.Property(x => x.Z_AUT).HasColumnName("Z_AUT");

            builder.Property(x => x.Z_EXDAY).HasColumnName("Z_EXDAY");
            builder.Property(x => x.Z_STMRP).HasColumnName("Z_STMRP");

            builder.Property(x => x.Z_EXPON).HasColumnName("Z_EXPON");
            builder.Property(x => x.E_FLAG).HasColumnName("E_FLAG");

            builder.Property(x => x.REG_FEES).HasColumnName("REG_FEES");
            builder.Property(x => x.REG_VALID_DAYS).HasColumnName("REG_VALID_DAYS");

            builder.Property(x => x.Z_WHATSNEW).HasColumnName("Z_WHATSNEW");

            builder.Property(x => x.LAB_LMT).HasColumnName("LAB_LMT");
            builder.Property(x => x.PHA_LMT).HasColumnName("PHA_LMT");
            builder.Property(x => x.HOS_LMT).HasColumnName("HOS_LMT");
            builder.Property(x => x.TOT_LMT).HasColumnName("TOT_LMT");
            builder.Property(x => x.DUE_LMT).HasColumnName("DUE_LMT");

            builder.Property(x => x.Z_STATUS).HasColumnName("Z_STATUS");

            builder.Property(x => x.id).HasColumnName("id");
            builder.Property(x => x.createdon).HasColumnName("createdon");

            builder.Property(x => x.Logo).HasColumnName("Logo");
        }
    }
}