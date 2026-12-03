using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings
{
    public class ReferralMasterMap : IEntityTypeConfiguration<ReferralMaster>
    {
        public void Configure(EntityTypeBuilder<ReferralMaster> builder)
        {
            builder.ToTable("REF_DOC", "dbo");

            builder.HasKey(x => x.id);

            builder.Property(x => x.id).HasColumnName("id");

            builder.Property(x => x.RD_CODE).HasColumnName("RD_CODE");
            builder.Property(x => x.RD_TYPE).HasColumnName("RD_TYPE");
            builder.Property(x => x.RD_DEPT).HasColumnName("RD_DEPT");
            builder.Property(x => x.RD_NAME).HasColumnName("RD_NAME");
            builder.Property(x => x.RD_STATUS).HasColumnName("RD_STATUS");
            builder.Property(x => x.RD_REGNO).HasColumnName("RD_REGNO");
            builder.Property(x => x.RD_DESC).HasColumnName("RD_DESC");

            builder.Property(x => x.RD_ADDR1).HasColumnName("RD_ADDR1");
            builder.Property(x => x.RD_ADDR2).HasColumnName("RD_ADDR2");
            builder.Property(x => x.RD_ADDR3).HasColumnName("RD_ADDR3");
            builder.Property(x => x.RD_ADDR4).HasColumnName("RD_ADDR4");

            builder.Property(x => x.RD_TELPH).HasColumnName("RD_TELPH");
            builder.Property(x => x.RD_MNO).HasColumnName("RD_MNO");
            builder.Property(x => x.RD_EMAIL).HasColumnName("RD_EMAIL");
            builder.Property(x => x.RD_WWW).HasColumnName("RD_WWW");

            builder.Property(x => x.RD_PCENT).HasColumnName("RD_PCENT");
            builder.Property(x => x.G_MODE).HasColumnName("G_MODE");

            builder.Property(x => x.USER_ID).HasColumnName("USER_ID");
            builder.Property(x => x.T_TIME).HasColumnName("T_TIME");
            builder.Property(x => x.T_DT).HasColumnName("T_DT");

            builder.Property(x => x.rd_conper).HasColumnName("rd_conper");
            builder.Property(x => x.RD_PHA).HasColumnName("RD_PHA");
            builder.Property(x => x.RD_HOS).HasColumnName("RD_HOS");
            builder.Property(x => x.RD_CON).HasColumnName("RD_CON");

            builder.Property(x => x.RD_FRDT).HasColumnName("RD_FRDT");
            builder.Property(x => x.RD_TODT).HasColumnName("RD_TODT");

            builder.Property(x => x.createdon).HasColumnName("createdon");
            builder.Property(x => x.DRV_ID).HasColumnName("DRV_ID");
            builder.Property(x => x.EXE_DATE).HasColumnName("EXE_DATE");

            builder.Property(x => x.RD_IPLAB).HasColumnName("RD_IPLAB");
            builder.Property(x => x.RD_IPPHA).HasColumnName("RD_IPPHA");
            builder.Property(x => x.RD_IPHOS).HasColumnName("RD_IPHOS");
            builder.Property(x => x.RD_IPCON).HasColumnName("RD_IPCON");
        }
    }
}
