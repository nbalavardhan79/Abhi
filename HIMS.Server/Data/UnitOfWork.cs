using System.Data;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage;

namespace HIMS.Server.Data
{
    internal class UnitOfWork : IUnitOfWork
    {
        private readonly DbContext _dbContext;
        private IDbContextTransaction? _transaction;
        private bool _disposed;

        public UnitOfWork(DbContext dbContext)
        {
            _dbContext = dbContext ?? throw new ArgumentNullException(nameof(dbContext));
        }

        public bool IsInTransaction => _transaction != null;

        public void BeginTransaction()
        {
            BeginTransaction(IsolationLevel.ReadCommitted);
        }

        public void BeginTransaction(IsolationLevel isolationLevel)
        {
            if (_transaction != null)
            {
                throw new ApplicationException("Cannot begin a new transaction while an existing transaction is still running.");
            }

            _transaction = _dbContext.Database.BeginTransaction(isolationLevel);
        }

        public void RollBackTransaction()
        {
            if (_transaction == null)
            {
                throw new ApplicationException("Cannot roll back a transaction while there is no transaction running.");
            }

            _transaction.Rollback();
            ReleaseCurrentTransaction();
        }

        public void CommitTransaction()
        {
            if (_transaction == null)
            {
                throw new ApplicationException("Cannot commit a transaction while there is no transaction running.");
            }

            try
            {
                _dbContext.SaveChanges();
                _transaction.Commit();
            }
            catch
            {
                RollBackTransaction();
                throw;
            }
            finally
            {
                ReleaseCurrentTransaction();
            }
        }

        public void SaveChanges()
        {
            if (IsInTransaction)
            {
                throw new ApplicationException("A transaction is running. Call CommitTransaction instead.");
            }

            _dbContext.SaveChanges();
        }

        public void SaveChanges(SaveOptions saveOptions)
        {
            SaveChanges();
        }

        public void Dispose()
        {
            if (_disposed)
            {
                return;
            }

            ReleaseCurrentTransaction();
            _disposed = true;
            GC.SuppressFinalize(this);
        }

        private void ReleaseCurrentTransaction()
        {
            _transaction?.Dispose();
            _transaction = null;
        }
    }
}
