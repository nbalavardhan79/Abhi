using HIMS.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class DeptMastMap : IEntityTypeConfiguration<DeptMast>
{
    public void Configure(EntityTypeBuilder<DeptMast> builder)
    {
        builder.HasNoKey();
        builder.ToTable("DEPT_MAST", "dbo");

        builder.Property(e => e.COMP_ID).HasMaxLength(50).HasColumnName("COMP_ID");
        builder.Property(e => e.DOC_FEE).HasColumnType("money").HasColumnName("DOC_FEE");
        builder.Property(e => e.DRV_ID).HasMaxLength(20).IsUnicode(false).HasColumnName("DRV_ID");
        builder.Property(e => e.D_CODE).HasMaxLength(50).HasColumnName("D_CODE");
        builder.Property(e => e.D_DT).HasColumnType("datetime").HasColumnName("D_DT");
        builder.Property(e => e.D_NAME).HasMaxLength(50).HasColumnName("D_NAME");
        builder.Property(e => e.D_STATUS).HasMaxLength(50).IsUnicode(false).HasColumnName("D_STATUS");
        builder.Property(e => e.D_TYPE).HasMaxLength(50).IsUnicode(false).HasColumnName("D_TYPE");
        builder.Property(e => e.EXE_DATE).HasColumnType("datetime").HasColumnName("EXE_DATE");
        builder.Property(e => e.FRI).HasMaxLength(50).HasColumnName("FRI");
        builder.Property(e => e.G_MODE).HasMaxLength(50).HasColumnName("G_MODE");
        builder.Property(e => e.HOD).HasMaxLength(50).HasColumnName("HOD");
        builder.Property(e => e.MCI_YN).HasMaxLength(50).IsUnicode(false).HasColumnName("MCI_YN");
        builder.Property(e => e.MED_SUR).HasMaxLength(50).IsUnicode(false).HasColumnName("MED_SUR");
        builder.Property(e => e.MON).HasMaxLength(50).HasColumnName("MON");
        builder.Property(e => e.NMC_CODE).HasMaxLength(50).IsUnicode(false).HasColumnName("NMC_CODE");
        builder.Property(e => e.NMC_NAME).HasMaxLength(90).IsUnicode(false).HasColumnName("NMC_NAME");
        builder.Property(e => e.NO_BEDS).HasColumnName("NO_BEDS");
        builder.Property(e => e.NO_UNITS).HasMaxLength(50).HasColumnName("NO_UNITS");
        builder.Property(e => e.REG_FEE).HasColumnType("money").HasColumnName("REG_FEE");
        builder.Property(e => e.REN_DOC).HasColumnType("money").HasColumnName("REN_DOC");
        builder.Property(e => e.REN_REG).HasColumnType("money").HasColumnName("REN_REG");
        builder.Property(e => e.ROOM_NO).HasMaxLength(50).HasColumnName("ROOM_NO");
        builder.Property(e => e.SAT).HasMaxLength(50).HasColumnName("SAT");
        builder.Property(e => e.SEQ_NO).HasColumnName("SEQ_NO");
        builder.Property(e => e.SUN).HasMaxLength(50).HasColumnName("SUN");
        builder.Property(e => e.THU).HasMaxLength(50).HasColumnName("THU");
        builder.Property(e => e.TUE).HasMaxLength(50).HasColumnName("TUE");
        builder.Property(e => e.T_TIME).HasMaxLength(50).HasColumnName("T_TIME");
        builder.Property(e => e.USER_ID).HasMaxLength(50).HasColumnName("USER_ID");
        builder.Property(e => e.WED).HasMaxLength(50).HasColumnName("WED");
        builder.Property(e => e.createdon).HasDefaultValueSql("(getdate())").HasColumnType("datetime").HasColumnName("createdon");
        builder.Property(e => e.d_name_old).HasMaxLength(100).HasColumnName("d_name_old");
        builder.Property(e => e.id).ValueGeneratedOnAdd().HasColumnName("id");
        builder.Property(e => e.D_ACTIVITY).HasColumnName("D_ACTIVITY");
    }
}

