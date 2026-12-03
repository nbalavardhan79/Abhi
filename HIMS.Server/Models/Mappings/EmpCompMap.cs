using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class EmpCompMap : IEntityTypeConfiguration<EmpComp>
{
    public void Configure(EntityTypeBuilder<EmpComp> builder)
    {
        builder.ToTable("EMP_COMP", "dbo");
        builder.HasNoKey();
        builder.Property(x => x.ECCODE).HasColumnName("EC_CODE").HasMaxLength(50);
        builder.Property(x => x.ECNAME).HasColumnName("EC_NAME").HasMaxLength(50);
        builder.Property(x => x.SERRATE).HasColumnName("SER_RATE").HasMaxLength(50);
        builder.Property(x => x.CONPER).HasColumnName("CON_PER").HasMaxLength(50);
        builder.Property(x => x.OPCRF).HasColumnName("OP_CRF").HasMaxLength(50);
        builder.Property(x => x.IPCRF).HasColumnName("IP_CRF").HasMaxLength(50);
        builder.Property(x => x.ECCAT).HasColumnName("EC_CAT").HasMaxLength(50);
        builder.Property(x => x.PHNO).HasColumnName("PH_NO").HasMaxLength(50);
        builder.Property(x => x.ECSTATUS).HasColumnName("EC_STATUS").HasMaxLength(50);
        builder.Property(x => x.ECDISC).HasColumnName("EC_DISC").HasColumnType("money");
        builder.Property(x => x.ECADDR1).HasColumnName("EC_ADDR1").HasMaxLength(50);
        builder.Property(x => x.ECADDR2).HasColumnName("EC_ADDR2").HasMaxLength(50);
        builder.Property(x => x.ECADDR3).HasColumnName("EC_ADDR3").HasMaxLength(50);
        builder.Property(x => x.ECCITY).HasColumnName("EC_CITY").HasMaxLength(50);
        builder.Property(x => x.NARREM).HasColumnName("NAR_REM").HasMaxLength(50);
        builder.Property(x => x.HOSID).HasColumnName("HOS_ID").HasMaxLength(50);
        builder.Property(x => x.GMODE).HasColumnName("G_MODE").HasMaxLength(50);
        builder.Property(x => x.USERID).HasColumnName("USER_ID").HasMaxLength(50);
        builder.Property(x => x.ECTIME).HasColumnName("EC_TIME").HasMaxLength(50);
        builder.Property(x => x.ECDT).HasColumnName("EC_DT").HasColumnType("datetime");
        builder.Property(x => x.GSTNO).HasColumnName("GST_NO").HasMaxLength(50);
        builder.Property(x => x.LEVELRATE1).HasColumnName("LEVELRATE_1").HasMaxLength(50);
        builder.Property(x => x.LEVELRATE2).HasColumnName("LEVELRATE_2").HasMaxLength(50);
        builder.Property(x => x.DISCRATE).HasColumnName("DISC_RATE");
        builder.Property(x => x.OPRATE).HasColumnName("OP_RATE").HasColumnType("money");
        builder.Property(x => x.labdisc).HasColumnName("lab_disc").HasColumnType("money");
        builder.Property(x => x.phadisc).HasColumnName("pha_disc").HasColumnType("money");
        builder.Property(x => x.opdays).HasColumnName("op_days");
        builder.Property(x => x.PVTGOVT).HasColumnName("PVT_GOVT").HasMaxLength(50);
        builder.Property(x => x.PKGSERRATE).HasColumnName("PKG_SER_RATE").HasMaxLength(20);
        builder.Property(x => x.CLINSIDEDISC).HasColumnName("CLINSIDE_DISC").HasColumnType("money");
        builder.Property(x => x.CLOUTSIDEDISC).HasColumnName("CLOUTSIDE_DISC").HasColumnType("money");
        builder.Property(x => x.RDDISC).HasColumnName("RD_DISC").HasColumnType("money");
        builder.Property(x => x.COMPTYPE).HasColumnName("COMP_TYPE").HasMaxLength(20);
        builder.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
        builder.Property(x => x.createdon).HasColumnName("createdon").HasColumnType("datetime");
        builder.Property(x => x.DRVID).HasColumnName("DRV_ID").HasMaxLength(20);
        builder.Property(x => x.EXEDATE).HasColumnName("EXE_DATE").HasColumnType("datetime");
    }
}
