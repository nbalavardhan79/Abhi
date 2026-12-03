using HIMS.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class OutPatMap : IEntityTypeConfiguration<OutPat>
{
    public void Configure(EntityTypeBuilder<OutPat> builder)
    {
        builder.ToTable("OUT_PAT", "dbo");
        builder.HasKey(x => x.OP_NO);

        builder.Property(x => x.SL_NO).HasColumnName("SL_NO");
        builder.Property(x => x.OP_NO).HasColumnName("OP_NO");
        builder.Property(x => x.OP_DT).HasColumnName("OP_DT");
        builder.Property(x => x.VAL_DT).HasColumnName("VAL_DT");
        builder.Property(x => x.UMR_NO).HasColumnName("UMR_NO");
        builder.Property(x => x.OP_DEPT).HasColumnName("OP_DEPT");
        builder.Property(x => x.OP_ON).HasColumnName("OP_ON");
        builder.Property(x => x.PAT_CRF).HasColumnName("PAT_CRF");
        builder.Property(x => x.OP_TYPE).HasColumnName("OP_TYPE");
        builder.Property(x => x.OP_STATUS).HasColumnName("OP_STATUS");
        builder.Property(x => x.TOKEN_NO).HasColumnName("TOKEN_NO");
        builder.Property(x => x.SER_RATE).HasColumnName("SER_RATE");
        builder.Property(x => x.OP_PATCAT).HasColumnName("OP_PATCAT");
        builder.Property(x => x.OP_NAME).HasColumnName("OP_NAME");
        builder.Property(x => x.OP_PREFIX).HasColumnName("OP_PREFIX");
        builder.Property(x => x.OP_SEX).HasColumnName("OP_SEX");
        builder.Property(x => x.OP_AGE).HasColumnName("OP_AGE");
        builder.Property(x => x.OP_UNIT).HasColumnName("OP_UNIT");
        builder.Property(x => x.OP_DMY).HasColumnName("OP_DMY");
        builder.Property(x => x.OP_DAY).HasColumnName("OP_DAY");
        builder.Property(x => x.OP_MON).HasColumnName("OP_MON");
        builder.Property(x => x.OP_YEAR).HasColumnName("OP_YEAR");
        builder.Property(x => x.OP_ADD1).HasColumnName("OP_ADD1");
        builder.Property(x => x.OP_CITY).HasColumnName("OP_CITY");
        builder.Property(x => x.OP_TELPH).HasColumnName("OP_TELPH");
        builder.Property(x => x.OP_RELIGION).HasColumnName("OP_RELIGION");
        builder.Property(x => x.OP_NOTE).HasColumnName("OP_NOTE");
        builder.Property(x => x.OP_DOB).HasColumnName("OP_DOB");
        builder.Property(x => x.OP_CONDOC).HasColumnName("OP_CONDOC");
        builder.Property(x => x.BANK_NAME).HasColumnName("BANK_NAME");
        builder.Property(x => x.PAY_MODE).HasColumnName("PAY_MODE");
        builder.Property(x => x.CHQ_NO).HasColumnName("CHQ_NO");
        builder.Property(x => x.CHQ_DT).HasColumnName("CHQ_DT");
        builder.Property(x => x.OP_FEE).HasConversion<double?>().HasColumnName("OP_FEE");
        builder.Property(x => x.Due_Amount).HasConversion<double?>().HasColumnName("Due_Amount");
        builder.Property(x => x.Due_Status).HasColumnName("Due_Status");
        builder.Property(x => x.Card_Transaction_No).HasColumnName("Card_Transaction_No");
        builder.Property(x => x.UPI_Transaction_No).HasColumnName("UPI_Transaction_No");
        builder.Property(x => x.RECD_CASH).HasConversion<double?>().HasColumnName("RECD_CASH");
        builder.Property(x => x.RECD_CARD).HasConversion<double?>().HasColumnName("RECD_CARD");
        builder.Property(x => x.OP_UPI).HasConversion<double?>().HasColumnName("OP_UPI");
        builder.Property(x => x.AGE_YEARS).HasColumnName("AGE_YEARS");
        builder.Property(x => x.AGE_MONTHS).HasColumnName("AGE_MONTHS");
        builder.Property(x => x.AGE_DAYS).HasColumnName("AGE_DAYS");
        builder.Property(x => x.HOS_ID).HasColumnName("HOS_ID");
        builder.Property(x => x.G_MODE).HasColumnName("G_MODE");
        builder.Property(x => x.USER_ID).HasColumnName("USER_ID");
        builder.Property(x => x.T_TIME).HasColumnName("T_TIME");
        builder.Property(x => x.createdon).HasColumnName("createdon");
        builder.Property(x => x.OP_DIAG).HasColumnName("OP_DIAG");
        builder.Property(x => x.OP_REFDOC).HasColumnName("OP_REFDOC");
        builder.Property(x => x.AUT_BY).HasColumnName("AUT_BY");
        builder.Property(x => x.IP_NO).HasColumnName("IP_NO");
        builder.Property(x => x.OP_AREA).HasColumnName("OP_AREA");
        builder.Property(x => x.OP_REPTNO).HasColumnName("OP_REPTNO");
        builder.Property(x => x.REG_TIME).HasColumnName("REG_TIME");
        builder.Property(x => x.PRO_CODE).HasColumnName("PRO_CODE");
        builder.Property(x => x.DAY_NO).HasColumnName("DAY_NO");
        builder.Property(x => x.EXP_DT).HasColumnName("EXP_DT");
        builder.Property(x => x.OP_REGION).HasColumnName("OP_REGION");
        builder.Property(x => x.OP_RMNO).HasColumnName("OP_RMNO");
        builder.Property(x => x.PAT_REG).HasColumnName("PAT_REG");
        builder.Property(x => x.OP_OCC).HasColumnName("OP_OCC");
        builder.Property(x => x.OP_QLFY).HasColumnName("OP_QLFY");
        builder.Property(x => x.OP_MARITAL).HasColumnName("OP_MARITAL");
        // Vitals
        builder.Property(x => x.pat_weight).HasConversion<double?>().HasColumnName("pat_weight");
        builder.Property(x => x.pat_bp).HasColumnName("pat_bp");
        builder.Property(x => x.pat_temp).HasConversion<double?>().HasColumnName("pat_temp");
        builder.Property(x => x.pat_rbs).HasConversion<double?>().HasColumnName("pat_rbs");
        builder.Property(x => x.pat_spo2).HasConversion<double?>().HasColumnName("pat_spo2");
        builder.Property(x => x.pat_height).HasConversion<double?>().HasColumnName("pat_height");
        builder.Property(x => x.HEART_RATE).HasConversion<double?>().HasColumnName("HEART_RATE");
        builder.Property(x => x.RESP_RATE).HasConversion<double?>().HasColumnName("RESP_RATE");
        builder.Property(x => x.PAT_BMI).HasConversion<double?>().HasColumnName("PAT_BMI");

        // ================= GUARDIAN =================
        builder.Property(x => x.OP_FGNAME).HasColumnName("OP_FGNAME");
        builder.Property(x => x.REL_SHIP).HasColumnName("REL_SHIP");
        builder.Property(x => x.OP_FGAGE).HasColumnName("OP_FGAGE");
        builder.Property(x => x.OP_FGSEX).HasColumnName("OP_FGSEX");
        builder.Property(x => x.OP_FGPHNO).HasColumnName("OP_FGPHNO");
        builder.Property(x => x.OP_FGADHAR).HasColumnName("OP_FGADHAR");
        builder.Property(x => x.OP_FGADD1).HasColumnName("OP_FGADD1");
        builder.Property(x => x.OP_FGEDU).HasColumnName("OP_FGEDU");
        builder.Property(x => x.OP_FGOCC).HasColumnName("OP_FGOCC");

        // ================= ADDRESS =================
        builder.Property(x => x.OP_ADD2).HasColumnName("OP_ADD2");
        builder.Property(x => x.OP_ADD3).HasColumnName("OP_ADD3");
        builder.Property(x => x.OP_ADD4).HasColumnName("OP_ADD4");
        builder.Property(x => x.OP_TELPH2).HasColumnName("OP_TELPH2");

        // ================= FINANCIAL =================
        builder.Property(x => x.DOC_FEE).HasConversion<double?>().HasColumnName("DOC_FEE");
        builder.Property(x => x.HOS_FEE).HasConversion<double?>().HasColumnName("HOS_FEE");
        builder.Property(x => x.OPS_AMT).HasConversion<double?>().HasColumnName("OPS_AMT");
        builder.Property(x => x.OP_DISCA).HasConversion<double?>().HasColumnName("OP_DISCA");
    }
}
