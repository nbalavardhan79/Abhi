using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings
{
    public class FeeReptMap : IEntityTypeConfiguration<FeeRept>
    {
        public void Configure(EntityTypeBuilder<FeeRept> builder)
        {
            builder.ToTable("FEE_REPT", "dbo");

            builder.HasKey(x => x.Id);

            builder.Property(x => x.Id).HasColumnName("id");

            builder.Property(x => x.REPT_NO).HasColumnName("REPT_NO");
            builder.Property(x => x.REPT_DT).HasColumnName("REPT_DT");
            builder.Property(x => x.TRN_TYPE).HasColumnName("TRN_TYPE");
            builder.Property(x => x.REPT_TYPE).HasColumnName("REPT_TYPE");

            builder.Property(x => x.PAT_CRF).HasColumnName("PAT_CRF");
            builder.Property(x => x.COMP_REF).HasColumnName("COMP_REF");
            builder.Property(x => x.UMR_NO).HasColumnName("UMR_NO");

            builder.Property(x => x.PKG_INCEXC).HasColumnName("PKG_INCEXC");
            builder.Property(x => x.PAT_CAT).HasColumnName("PAT_CAT");
            builder.Property(x => x.PAT_TYPE).HasColumnName("PAT_TYPE");
            builder.Property(x => x.PAT_NO).HasColumnName("PAT_NO");

            builder.Property(x => x.PAT_NAME).HasColumnName("PAT_NAME");
            builder.Property(x => x.PAT_SEX).HasColumnName("PAT_SEX");
            builder.Property(x => x.PAT_AGE).HasColumnName("PAT_AGE");
            builder.Property(x => x.PAT_DMY).HasColumnName("PAT_DMY");

            builder.Property(x => x.FEE_FOR).HasColumnName("FEE_FOR");
            builder.Property(x => x.CON_CODE).HasColumnName("CON_CODE");
            builder.Property(x => x.PAT_DEPT).HasColumnName("PAT_DEPT");
            builder.Property(x => x.REF_DOC).HasColumnName("REF_DOC");

            builder.Property(x => x.AC_CODE).HasColumnName("AC_CODE");
            builder.Property(x => x.AG_CODE).HasColumnName("AG_CODE");
            builder.Property(x => x.SG_CODE).HasColumnName("SG_CODE");

            builder.Property(x => x.SER_CODE).HasColumnName("SER_CODE");
            builder.Property(x => x.SER_NAME).HasColumnName("SER_NAME");

            builder.Property(x => x.SDB_CODE).HasColumnName("SDB_CODE");
            builder.Property(x => x.SDB_NAME).HasColumnName("SDB_NAME");

            builder.Property(x => x.APR_AMT).HasColumnName("APR_AMT");
            builder.Property(x => x.BILL_AMT).HasColumnName("BILL_AMT");
            builder.Property(x => x.REPT_AMT).HasColumnName("REPT_AMT");
            builder.Property(x => x.CON_P).HasColumnName("CON_P");
            builder.Property(x => x.CON_A).HasColumnName("CON_A");

            builder.Property(x => x.TOT_AMT).HasColumnName("TOT_AMT");
            builder.Property(x => x.RECD_AMT).HasColumnName("RECD_AMT");
            builder.Property(x => x.DUE_AMT).HasColumnName("DUE_AMT");

            builder.Property(x => x.COPAY_P).HasColumnName("COPAY_P");
            builder.Property(x => x.COPAY_A).HasColumnName("COPAY_A");
            builder.Property(x => x.EXC_AMT).HasColumnName("EXC_AMT");

            builder.Property(x => x.AUT_BY).HasColumnName("AUT_BY");
            builder.Property(x => x.TO_WHOM).HasColumnName("TO_WHOM");

            builder.Property(x => x.REF_NO).HasColumnName("REF_NO");
            builder.Property(x => x.REF_DT).HasColumnName("REF_DT");

            builder.Property(x => x.NAR_REM).HasColumnName("NAR_REM");
            builder.Property(x => x.CAT_CODE).HasColumnName("CAT_CODE");
            builder.Property(x => x.SER_RATE).HasColumnName("SER_RATE");

            builder.Property(x => x.DUE_REPT).HasColumnName("DUE_REPT");
            builder.Property(x => x.FREE_YN).HasColumnName("FREE_YN");

            builder.Property(x => x.CARD_HOLDER).HasColumnName("CARD_HOLDER");
            builder.Property(x => x.BANK_NAME).HasColumnName("BANK_NAME");
            builder.Property(x => x.PAY_MODE).HasColumnName("PAY_MODE");

            builder.Property(x => x.CHQ_NO).HasColumnName("CHQ_NO");
            builder.Property(x => x.CHQ_DT).HasColumnName("CHQ_DT");

            builder.Property(x => x.REGD_NO).HasColumnName("REGD_NO");
            builder.Property(x => x.L_CODE).HasColumnName("L_CODE");
            builder.Property(x => x.REPT_SCH).HasColumnName("REPT_SCH");

            builder.Property(x => x.FR_DAY).HasColumnName("FR_DAY");
            builder.Property(x => x.FR_MON).HasColumnName("FR_MON");
            builder.Property(x => x.FR_YEAR).HasColumnName("FR_YEAR");

            builder.Property(x => x.HOS_ID).HasColumnName("HOS_ID");
            builder.Property(x => x.G_MODE).HasColumnName("G_MODE");
            builder.Property(x => x.USER_GS).HasColumnName("USER_GS");
            builder.Property(x => x.USER_ID).HasColumnName("USER_ID");

            builder.Property(x => x.T_TIME).HasColumnName("T_TIME");
            builder.Property(x => x.T_DT).HasColumnName("T_DT");

            builder.Property(x => x.RECD_CARD).HasColumnName("RECD_CARD");
            builder.Property(x => x.RECD_CASH).HasColumnName("RECD_CASH");

            builder.Property(x => x.UPI).HasColumnName("UPI");
            builder.Property(x => x.DUE_DIS).HasColumnName("DUE_DIS");

            builder.Property(x => x.WALLET_AMT).HasColumnName("WALLET_AMT");
            builder.Property(x => x.WALLET_YN).HasColumnName("WALLET_YN");

            builder.Property(x => x.PRO_CODE).HasColumnName("PRO_CODE");
            builder.Property(x => x.IOP).HasColumnName("IOP");
            builder.Property(x => x.DRV_ID).HasColumnName("DRV_ID");

            builder.Property(x => x.GROUP_BY).HasColumnName("GROUP_BY");
            builder.Property(x => x.REPT_CAT).HasColumnName("REPT_CAT");
            builder.Property(x => x.OP_ON).HasColumnName("OP_ON");

            builder.Property(x => x.EXE_DATE).HasColumnName("EXE_DATE");
            builder.Property(x => x.createdon).HasColumnName("createdon");

            builder.Property(x => x.DISC_APR_STATUS).HasColumnName("DISC_APR_STATUS");
        }
    }
}
