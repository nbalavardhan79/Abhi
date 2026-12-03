using HIMS.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class PatRegMap : IEntityTypeConfiguration<PatReg>
{
    public void Configure(EntityTypeBuilder<PatReg> builder)
    {
        builder.ToTable("PAT_REG", "dbo");
        builder.HasKey(x => new { x.COMP_ID, x.UMR_NO }).HasName("PK_pat_reg");

        builder.Property(x => x.SL_NO).HasColumnName("SL_NO");
        builder.Property(x => x.UMR_NO).HasColumnName("UMR_NO");
        builder.Property(x => x.PR_DT).HasColumnName("PR_DT");
        builder.Property(x => x.PR_DOB).HasColumnName("PR_DOB");
        builder.Property(x => x.PR_PREFIX).HasColumnName("PR_PREFIX");
        builder.Property(x => x.PR_NAME).HasColumnName("PR_NAME");
        builder.Property(x => x.PR_SEX).HasColumnName("PR_SEX");
        builder.Property(x => x.PR_AGE).HasColumnName("PR_AGE");
        builder.Property(x => x.PR_DMY).HasColumnName("PR_DMY");
        builder.Property(x => x.FG_NAME).HasColumnName("FG_NAME");
        builder.Property(x => x.BLD_GRP).HasColumnName("BLD_GRP");
        builder.Property(x => x.PR_DAY).HasColumnName("PR_DAY");
        builder.Property(x => x.PR_MON).HasColumnName("PR_MON");
        builder.Property(x => x.PR_YEAR).HasColumnName("PR_YEAR");
        builder.Property(x => x.PR_ADD1).HasColumnName("PR_ADD1");
        builder.Property(x => x.PR_ADD2).HasColumnName("PR_ADD2");
        builder.Property(x => x.PR_ADD3).HasColumnName("PR_ADD3");
        builder.Property(x => x.PR_ADD4).HasColumnName("PR_ADD4");
        builder.Property(x => x.PR_FEE).HasColumnName("PR_FEE");
        builder.Property(x => x.Due_Amount).HasColumnName("Due_Amount");
        builder.Property(x => x.Due_Status).HasColumnName("Due_Status");
        builder.Property(x => x.RECD_CASH).HasColumnName("recd_cash");
        builder.Property(x => x.RECD_CARD).HasColumnName("recd_card");
        builder.Property(x => x.RECD_UPI).HasColumnName("recd_UPI");
        builder.Property(x => x.Card_Transaction_No).HasColumnName("Card_Transaction_No");
        builder.Property(x => x.UPI_Transaction_No).HasColumnName("UPI_Transaction_No");
        builder.Property(x => x.CARD_HOLDER).HasColumnName("CARD_HOLDER");
        builder.Property(x => x.BANK_NAME).HasColumnName("BANK_NAME");
        builder.Property(x => x.PAY_MODE).HasColumnName("PAY_MODE");
        builder.Property(x => x.CHQ_NO).HasColumnName("CHQ_NO");
        builder.Property(x => x.CHQ_DT).HasColumnName("CHQ_DT");
        builder.Property(x => x.PR_CITY).HasColumnName("PR_CITY");
        builder.Property(x => x.PR_TELPH).HasColumnName("PR_TELPH");
        builder.Property(x => x.PR_RELIGION).HasColumnName("PR_RELIGION");
        builder.Property(x => x.PR_OCC).HasColumnName("PR_OCC");
        builder.Property(x => x.PR_NOTE).HasColumnName("PR_NOTE");
        builder.Property(x => x.PR_EMAIL).HasColumnName("PR_EMAIL");
        builder.Property(x => x.PR_REFERAL).HasColumnName("PR_REFERAL");
        builder.Property(x => x.COMP_ID).HasColumnName("COMP_ID");
        builder.Property(x => x.G_MODE).HasColumnName("G_MODE");
        builder.Property(x => x.USER_ID).HasColumnName("USER_ID");
        builder.Property(x => x.T_TIME).HasColumnName("T_TIME");
        builder.Property(x => x.SMS_YN).HasColumnName("SMS_YN");
        builder.Property(x => x.SMS_TIME).HasColumnName("SMS_TIME");
        builder.Property(x => x.STAFF_YN).HasColumnName("STAFF_YN");
        builder.Property(x => x.AADHAR_NO).HasColumnName("AADHAR_NO");
        builder.Property(x => x.PR_SOURCE).HasColumnName("PR_SOURCE");
        builder.Property(x => x.PR_OD).HasColumnName("PR_OD");
        builder.Property(x => x.PR_AREA).HasColumnName("PR_AREA");
        builder.Property(x => x.DAY_NO).HasColumnName("DAY_NO");
        builder.Property(x => x.PR_MARITAL).HasColumnName("PR_MARITAL");
        builder.Property(x => x.PR_QLFY).HasColumnName("PR_QLFY");
        builder.Property(x => x.COMP_REF).HasColumnName("COMP_REF");
        builder.Property(x => x.EXE_DATE).HasColumnName("EXE_DATE");
        builder.Property(x => x.PR_TELPH2).HasColumnName("PR_TELPH2");
        builder.Property(x => x.AGE_YEARS).HasColumnName("AGE_YEARS");
        builder.Property(x => x.AGE_MONTHS).HasColumnName("AGE_MONTHS");
        builder.Property(x => x.AGE_DAYS).HasColumnName("AGE_DAYS");
        builder.Property(x => x.Id).HasColumnName("id").ValueGeneratedOnAdd();
        builder.Property(x => x.createdon).HasColumnName("createdon");
        builder.Property(x => x.DRV_ID).HasColumnName("DRV_ID");
    }
}
