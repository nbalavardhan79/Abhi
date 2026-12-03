using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace HIMS.Server.Models.Mappings;

public class CategoryMap : IEntityTypeConfiguration<Category>
{
    public void Configure(EntityTypeBuilder<Category> builder)
    {
        builder.ToTable("CategoryMaster", "dbo");
        builder.HasKey(x => x.Id);

        builder.Property(x => x.Id).HasColumnName("Id");
        builder.Property(x => x.CategoryName).HasColumnName("CategoryName");
        builder.Property(x => x.Description).HasColumnName("Description");
        builder.Property(x => x.CategoryCode).HasColumnName("CategoryCode");
        builder.Property(x => x.CategoryType).HasColumnName("CategoryType");
        builder.Property(x => x.CategoryGroup).HasColumnName("CategoryGroup");
        builder.Property(x => x.SeqNo).HasColumnName("SeqNo");
        builder.Property(x => x.IsActive).HasColumnName("IsActive");
        builder.Property(x => x.CreatedBy).HasColumnName("CreatedBy");
        builder.Property(x => x.CreatedOn).HasColumnName("CreatedOn");
        builder.Property(x => x.ModifiedBy).HasColumnName("ModifiedBy");
        builder.Property(x => x.ModificedOn).HasColumnName("ModificedOn");
    }
}
