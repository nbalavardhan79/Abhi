using HIMS.Server.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class CategoryMasterMap : IEntityTypeConfiguration<CategoryMaster>
{
    public void Configure(EntityTypeBuilder<CategoryMaster> builder)
    {
        builder.ToTable("CategoryMaster", "dbo");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Id).HasColumnName("Id").ValueGeneratedOnAdd();
        builder.Property(x => x.CategoryName).HasColumnName("CategoryName").HasMaxLength(200);
        builder.Property(x => x.Decription).HasColumnName("Decription").HasMaxLength(200);
        builder.Property(x => x.CategoryCode).HasColumnName("CategoryCode").HasMaxLength(50);
        builder.Property(x => x.CategoryGroup).HasColumnName("CategoryGroup").HasMaxLength(100);
        builder.Property(x => x.SeqNo).HasColumnName("SeqNo");
        builder.Property(x => x.IsActive).HasColumnName("IsActive");
        builder.Property(x => x.CreatedBy).HasColumnName("CreatedBy");
        builder.Property(x => x.CreatedOn).HasColumnName("CreatedOn").HasColumnType("datetime");
        builder.Property(x => x.ModifiedBy).HasColumnName("ModifiedBy");
        builder.Property(x => x.ModifiedOn).HasColumnName("ModifiedOn").HasColumnType("datetime");
    }
}

