using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class MenuManagementDetailMap : IEntityTypeConfiguration<MenuManagementDetail>
{
    public void Configure(EntityTypeBuilder<MenuManagementDetail> builder)
    {
        builder.ToTable("MenuManagementDetail", "dbo");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Id).HasColumnName("Id");
        builder.Property(x => x.MenuMasterId).HasColumnName("MenuMasterId");
        builder.Property(x => x.UserId).HasColumnName("UserId");
        builder.Property(x => x.IsActive).HasColumnName("IsActive");
        builder.Property(x => x.IsView).HasColumnName("IsView");
        builder.Property(x => x.IsAdd).HasColumnName("IsAdd");
        builder.Property(x => x.IsUpdate).HasColumnName("IsUpdate");
        builder.Property(x => x.IsDelete).HasColumnName("IsDelete");
        builder.Property(x => x.IsUpload).HasColumnName("IsUpload");
        builder.Property(x => x.UandR).HasColumnName("UandR");
        builder.Property(x => x.IsApprove).HasColumnName("IsApprove");
        builder.Property(x => x.HospitalTypeField).HasColumnName("HospitalTypeField");
        builder.Property(x => x.ReceiptView).HasColumnName("ReceiptView");
        builder.Property(x => x.DownloadAsPDF).HasColumnName("DownloadAsPDF");
        builder.Property(x => x.DownloadAsExcel).HasColumnName("DownloadAsExcel");
        builder.Property(x => x.DownloadAsJson).HasColumnName("DownloadAsJson");
        builder.Property(x => x.CreatedBy).HasColumnName("CreatedBy");
        builder.Property(x => x.CreatedOn).HasColumnName("CreatedOn");
        builder.Property(x => x.ModifiedBy).HasColumnName("ModifiedBy");
        builder.Property(x => x.ModifiedOn).HasColumnName("ModifiedOn");
    }
}
