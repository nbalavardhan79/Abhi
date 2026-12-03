using System.Linq.Expressions;
using HIMS.Server.Data.HelperClass;
using HIMS.Server.Models;
using Microsoft.EntityFrameworkCore;

namespace HIMS.Server.Data
{
    public class GenericRepository : IRepository
    {
        private readonly DbContext _context;
        private IUnitOfWork? _unitOfWork;

        public GenericRepository()
            : this(CreateContext())
        {
        }

        public GenericRepository(string connectionStringName)
            : this(CreateContext(connectionStringName))
        {
        }

        public GenericRepository(VLSHMSContext context)
            : this((DbContext)context)
        {
        }

        public GenericRepository(DbContext context)
        {
            _context = context ?? throw new ArgumentNullException(nameof(context));
        }

        public TEntity GetByKey<TEntity>(object keyValue) where TEntity : class
        {
            return _context.Set<TEntity>().Find(keyValue)!;
        }

        public IQueryable<TEntity> GetQuery<TEntity>() where TEntity : class
        {
            return _context.Set<TEntity>();
        }

        public IQueryable<TEntity> GetQuery<TEntity>(Expression<Func<TEntity, bool>> predicate) where TEntity : class
        {
            return GetQuery<TEntity>().Where(predicate);
        }

        public IQueryable<TEntity> GetQuery<TEntity>(ISpecification<TEntity> criteria) where TEntity : class
        {
            return criteria.SatisfyingEntitiesFrom(GetQuery<TEntity>());
        }

        public TEntity Single<TEntity>(Expression<Func<TEntity, bool>> criteria) where TEntity : class
        {
            return GetQuery<TEntity>().Single(criteria);
        }

        public TEntity Single<TEntity>(ISpecification<TEntity> criteria) where TEntity : class
        {
            return criteria.SatisfyingEntityFrom(GetQuery<TEntity>());
        }

        public TEntity First<TEntity>(Expression<Func<TEntity, bool>> predicate) where TEntity : class
        {
            return GetQuery<TEntity>().First(predicate);
        }

        public TEntity First<TEntity>(ISpecification<TEntity> criteria) where TEntity : class
        {
            return criteria.SatisfyingEntitiesFrom(GetQuery<TEntity>()).First();
        }

        public TEntity First<TEntity, TOrderBy>(
            Expression<Func<TEntity, bool>> criteria,
            Expression<Func<TEntity, TOrderBy>> orderBy,
            SortOrder sortOrder = SortOrder.Ascending) where TEntity : class
        {
            return sortOrder == SortOrder.Ascending
                ? GetQuery<TEntity>(criteria).OrderBy(orderBy).FirstOrDefault()!
                : GetQuery<TEntity>(criteria).OrderByDescending(orderBy).FirstOrDefault()!;
        }

        public void Add<TEntity>(TEntity entity) where TEntity : class
        {
            ArgumentNullException.ThrowIfNull(entity);
            _context.Set<TEntity>().Add(entity);
        }

        public void Add<TEntity>(ICollection<TEntity> entities) where TEntity : class
        {
            ArgumentNullException.ThrowIfNull(entities);
            if (entities.Count == 0)
            {
                return;
            }

            _context.Set<TEntity>().AddRange(entities);
        }

        public void Attach<TEntity>(TEntity entity) where TEntity : class
        {
            ArgumentNullException.ThrowIfNull(entity);
            _context.Set<TEntity>().Attach(entity);
        }

        public void Delete<TEntity>(TEntity entity) where TEntity : class
        {
            ArgumentNullException.ThrowIfNull(entity);
            _context.Set<TEntity>().Remove(entity);
        }

        public void Delete<TEntity>(Expression<Func<TEntity, bool>> criteria) where TEntity : class
        {
            var entities = GetQuery<TEntity>(criteria).ToList();
            if (entities.Count == 0)
            {
                return;
            }

            _context.Set<TEntity>().RemoveRange(entities);
        }

        public void Delete<TEntity>(ISpecification<TEntity> criteria) where TEntity : class
        {
            var entities = criteria.SatisfyingEntitiesFrom(GetQuery<TEntity>()).ToList();
            if (entities.Count == 0)
            {
                return;
            }

            _context.Set<TEntity>().RemoveRange(entities);
        }

        public void Update<TEntity>(TEntity entity) where TEntity : class
        {
            ArgumentNullException.ThrowIfNull(entity);
            _context.Entry(entity).State = EntityState.Modified;
        }

        public IEnumerable<TEntity> Find<TEntity>(ISpecification<TEntity> criteria) where TEntity : class
        {
            return criteria.SatisfyingEntitiesFrom(GetQuery<TEntity>()).ToList();
        }

        public IEnumerable<TEntity> Find<TEntity>(Expression<Func<TEntity, bool>> criteria) where TEntity : class
        {
            return GetQuery<TEntity>(criteria).ToList();
        }

        public TEntity FindOne<TEntity>(ISpecification<TEntity> criteria) where TEntity : class
        {
            return criteria.SatisfyingEntitiesFrom(GetQuery<TEntity>()).FirstOrDefault()!;
        }

        public TEntity FindOne<TEntity>(Expression<Func<TEntity, bool>> criteria) where TEntity : class
        {
            return GetQuery<TEntity>(criteria).FirstOrDefault()!;
        }

        public IEnumerable<TEntity> GetAll<TEntity>() where TEntity : class
        {
            return GetQuery<TEntity>().ToList();
        }

        public IEnumerable<TEntity> Get<TEntity, TOrderBy>(
            Expression<Func<TEntity, TOrderBy>> orderBy,
            int pageIndex,
            int pageSize,
            SortOrder sortOrder = SortOrder.Ascending) where TEntity : class
        {
            var query = sortOrder == SortOrder.Ascending
                ? GetQuery<TEntity>().OrderBy(orderBy)
                : GetQuery<TEntity>().OrderByDescending(orderBy);

            return query.Skip((pageIndex - 1) * pageSize).Take(pageSize).ToList();
        }

        public IEnumerable<TEntity> Get<TEntity, TOrderBy>(
            Expression<Func<TEntity, bool>> criteria,
            Expression<Func<TEntity, TOrderBy>> orderBy,
            int pageIndex,
            int pageSize,
            SortOrder sortOrder = SortOrder.Ascending) where TEntity : class
        {
            var query = sortOrder == SortOrder.Ascending
                ? GetQuery<TEntity>(criteria).OrderBy(orderBy)
                : GetQuery<TEntity>(criteria).OrderByDescending(orderBy);

            return query.Skip((pageIndex - 1) * pageSize).Take(pageSize).ToList();
        }

        public IEnumerable<TEntity> Get<TEntity, TOrderBy>(
            ISpecification<TEntity> specification,
            Expression<Func<TEntity, TOrderBy>> orderBy,
            int pageIndex,
            int pageSize,
            SortOrder sortOrder = SortOrder.Ascending) where TEntity : class
        {
            var filteredQuery = specification.SatisfyingEntitiesFrom(GetQuery<TEntity>());
            var query = sortOrder == SortOrder.Ascending
                ? filteredQuery.OrderBy(orderBy)
                : filteredQuery.OrderByDescending(orderBy);

            return query.Skip((pageIndex - 1) * pageSize).Take(pageSize).ToList();
        }

        public int Count<TEntity>() where TEntity : class
        {
            return GetQuery<TEntity>().Count();
        }

        public int Count<TEntity>(Expression<Func<TEntity, bool>> criteria) where TEntity : class
        {
            return GetQuery<TEntity>().Count(criteria);
        }

        public int Count<TEntity>(ISpecification<TEntity> criteria) where TEntity : class
        {
            return criteria.SatisfyingEntitiesFrom(GetQuery<TEntity>()).Count();
        }

        public IEnumerable<TEntity> ExecuteStoreProcedure<TEntity>(string query, params object[] parameters) where TEntity : class
        {
            return _context.Set<TEntity>().FromSqlRaw(query, parameters).AsNoTracking().ToList();
        }

        public IUnitOfWork UnitOfWork => _unitOfWork ??= new UnitOfWork(_context);

        private static VLSHMSContext CreateContext(string? connectionStringName = null)
        {
            var resolvedConnectionName = string.IsNullOrWhiteSpace(connectionStringName)
                ? "DefaultConnection"
                : connectionStringName;

            var options = new DbContextOptionsBuilder<VLSHMSContext>()
                .UseSqlServer(ServiceUtility.GetConnectionString(resolvedConnectionName))
                .Options;

            return new VLSHMSContext(options);
        }
    }
}
