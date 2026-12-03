using HIMS.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class PackagesMap : IEntityTypeConfiguration<Packages>
{
    public void Configure(EntityTypeBuilder<Packages> builder)
    {
        builder.ToTable("PACKAGES", "dbo");
        builder.HasNoKey();

        builder.Property(x => x.PCODE).HasColumnName("P_CODE").HasMaxLength(50);
        builder.Property(x => x.EFFDT).HasColumnName("EFF_DT").HasColumnType("datetime");
        builder.Property(x => x.PKGTYPE).HasColumnName("PKG_TYPE").HasMaxLength(50);
        builder.Property(x => x.PNAME).HasColumnName("P_NAME").HasMaxLength(150).IsUnicode(false);
        builder.Property(x => x.PDEPT).HasColumnName("P_DEPT").HasMaxLength(50);
        builder.Property(x => x.PRATE1).HasColumnName("P_RATE1").HasColumnType("money");
        builder.Property(x => x.PRATE2).HasColumnName("P_RATE2").HasColumnType("money");
        builder.Property(x => x.PRATE3).HasColumnName("P_RATE3").HasColumnType("money");
        builder.Property(x => x.PRATE4).HasColumnName("P_RATE4").HasColumnType("money");
        builder.Property(x => x.PRATE5).HasColumnName("P_RATE5").HasColumnType("money");
        builder.Property(x => x.PRATE6).HasColumnName("P_RATE6").HasColumnType("money");
        builder.Property(x => x.PRATE7).HasColumnName("P_RATE7").HasColumnType("money");
        builder.Property(x => x.PRATE8).HasColumnName("P_RATE8").HasColumnType("money");
        builder.Property(x => x.PRATE9).HasColumnName("P_RATE9").HasColumnType("money");
        builder.Property(x => x.PRATE10).HasColumnName("P_RATE10").HasColumnType("money");
        builder.Property(x => x.PDESC).HasColumnName("P_DESC").HasMaxLength(200);
        builder.Property(x => x.GMODE).HasColumnName("G_MODE").HasMaxLength(50);
        builder.Property(x => x.USERID).HasColumnName("USER_ID").HasMaxLength(50);
        builder.Property(x => x.TTIME).HasColumnName("T_TIME").HasMaxLength(50);
        builder.Property(x => x.PKGCAT).HasColumnName("PKG_CAT").HasMaxLength(50);
        builder.Property(x => x.PSTATUS).HasColumnName("P_STATUS").HasMaxLength(10).IsUnicode(false);
        builder.Property(x => x.COMPID).HasColumnName("COMP_ID").HasMaxLength(10).IsUnicode(false);
        builder.Property(x => x.PKGCODE).HasColumnName("PKG_CODE").HasMaxLength(50).IsUnicode(false);
        builder.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
        builder.Property(x => x.createdon).HasColumnName("createdon").HasColumnType("datetime");
        builder.Property(x => x.DRVID).HasColumnName("DRV_ID").HasMaxLength(20).IsUnicode(false);
        builder.Property(x => x.EXEDATE).HasColumnName("EXE_DATE").HasColumnType("datetime");
    }
}
