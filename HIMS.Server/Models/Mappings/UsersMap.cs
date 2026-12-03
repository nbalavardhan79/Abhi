using HIMS.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class UsersMap : IEntityTypeConfiguration<Users>
{
    public void Configure(EntityTypeBuilder<Users> builder)
    {
        builder.HasNoKey();
        builder.ToTable("USER_MAST", "dbo");

        builder.Property(x => x.USER_ID).HasColumnName("USER_ID");
        builder.Property(x => x.USER_PWD).HasColumnName("USER_PWD");
        builder.Property(x => x.USER_NAME).HasColumnName("USER_NAME");
        builder.Property(x => x.USER_GS).HasColumnName("USER_GS");
        builder.Property(x => x.USER_ED).HasColumnName("USER_ED");
        builder.Property(x => x.USER_DE).HasColumnName("USER_DE");
        builder.Property(x => x.USER_DC).HasColumnName("USER_DC");
        builder.Property(x => x.USER_RP).HasColumnName("USER_RP");
        builder.Property(x => x.USER_VW).HasColumnName("USER_VW");
        builder.Property(x => x.USER_CD).HasColumnName("USER_CD");
        builder.Property(x => x.USER_MO).HasColumnName("USER_MO");
        builder.Property(x => x.USER_BO).HasColumnName("USER_BO");
        builder.Property(x => x.USER_AO).HasColumnName("USER_AO");
        builder.Property(x => x.USER_RFND).HasColumnName("USER_RFND");
        builder.Property(x => x.USER_CLAB).HasColumnName("USER_CLAB");
        builder.Property(x => x.USER_SR).HasColumnName("USER_SR");
        builder.Property(x => x.USER_RE).HasColumnName("USER_RE");
        builder.Property(x => x.DISC_LMT).HasColumnName("DISC_LMT");
        builder.Property(x => x.USER_STATUS).HasColumnName("USER_STATUS");
        builder.Property(x => x.USER_DESC).HasColumnName("USER_DESC");
        builder.Property(x => x.T_TIME).HasColumnName("T_TIME");
        builder.Property(x => x.T_DT).HasColumnName("T_DT");
        builder.Property(x => x.USER_REOPS).HasColumnName("USER_REOPS");
        builder.Property(x => x.USER_BD).HasColumnName("USER_BD");
        builder.Property(x => x.USER_UT).HasColumnName("USER_UT");
        builder.Property(x => x.USER_APR).HasColumnName("USER_APR");
        builder.Property(x => x.USER_FEER).HasColumnName("USER_FEER");
        builder.Property(x => x.USER_MAS).HasColumnName("USER_MAS");
        builder.Property(x => x.USER_WD).HasColumnName("USER_WD");
        builder.Property(x => x.USER_PR).HasColumnName("USER_PR");
        builder.Property(x => x.USER_LR).HasColumnName("USER_LR");
        builder.Property(x => x.USER_OED).HasColumnName("USER_OED");
        builder.Property(x => x.USER_ORED).HasColumnName("USER_ORED");
        builder.Property(x => x.USER_DED).HasColumnName("USER_DED");
        builder.Property(x => x.USER_PE).HasColumnName("USER_PE");
        builder.Property(x => x.USER_DBD).HasColumnName("USER_DBD");
        builder.Property(x => x.USER_OD).HasColumnName("USER_OD");
        builder.Property(x => x.USER_PD).HasColumnName("USER_PD");
        builder.Property(x => x.USER_DIS).HasColumnName("USER_DIS");
        builder.Property(x => x.USER_LRD).HasColumnName("USER_LRD");
        builder.Property(x => x.USER_LRE).HasColumnName("USER_LRE");
        builder.Property(x => x.user_sa).HasColumnName("user_sa");
        builder.Property(x => x.user_ps).HasColumnName("user_ps");
        builder.Property(x => x.USER_PNC).HasColumnName("USER_PNC");
        builder.Property(x => x.USER_IPED).HasColumnName("USER_IPED");
        builder.Property(x => x.USER_CALLOFF).HasColumnName("USER_CALLOFF");
        builder.Property(x => x.USER_DEPTSEC).HasColumnName("USER_DEPTSEC");
        builder.Property(x => x.USER_DESG).HasColumnName("USER_DESG");
        builder.Property(x => x.USER_EXP).HasColumnName("USER_EXP");
        builder.Property(x => x.COMP_ID).HasColumnName("COMP_ID");
        builder.Property(x => x.USER_MRED).HasColumnName("USER_MRED");
        builder.Property(x => x.USER_LOGIN).HasColumnName("USER_LOGIN");
        builder.Property(x => x.user_pmc).HasColumnName("user_pmc");
        builder.Property(x => x.user_bdc).HasColumnName("user_bdc");
        builder.Property(x => x.user_compchg).HasColumnName("user_compchg");
        builder.Property(x => x.USER_REP).HasColumnName("USER_REP");
        builder.Property(x => x.USER_UC).HasColumnName("USER_UC");
        builder.Property(x => x.user_RegFEd).HasColumnName("user_RegFEd");
        builder.Property(x => x.USER_CONCODE).HasColumnName("USER_CONCODE");
        builder.Property(x => x.USER_FREEOP).HasColumnName("USER_FREEOP");
        builder.Property(x => x.USER_REFMAS).HasColumnName("USER_REFMAS");
        builder.Property(x => x.USER_DUE).HasColumnName("USER_DUE");
        builder.Property(x => x.USER_CORP).HasColumnName("USER_CORP");
        builder.Property(x => x.SR_LMT).HasColumnName("SR_LMT");
        builder.Property(x => x.Id).HasColumnName("Id");
        builder.Property(x => x.createdon).HasColumnName("createdon");
        builder.Property(x => x.USER_REFPROC).HasColumnName("USER_REFPROC");
        builder.Property(x => x.USER_REFPYMT).HasColumnName("USER_REFPYMT");
        builder.Property(x => x.USER_REFED).HasColumnName("USER_REFED");
    }
}


