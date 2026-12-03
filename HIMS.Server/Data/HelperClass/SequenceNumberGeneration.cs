using HIMS.Server.Controllers;
using HIMS.Server.Models;
using log4net;
using Microsoft.EntityFrameworkCore;
using System.Text.RegularExpressions;

namespace HIMS.Server.Data.HelperClass
{
    public class SequenceNumberGeneration
    {
        private readonly VLSHMSContext context;
        private readonly IRepository repository;
        private static readonly ILog Log = LogManager.GetLogger(typeof(SequenceNumberGeneration));
        private sealed record SequencePeriod(
            DateTime Start,
            DateTime End,
            DateTime FormatDate,
            string ReseedType,
            string? Warning,
            bool IsValid = true,
            FinYear? FinancialYear = null,
            bool ShouldUpdateFinancialYear = false);
        public SequenceNumberGeneration()
        {
            var options = new DbContextOptionsBuilder<VLSHMSContext>().UseSqlServer(ServiceUtility.GetConnectionString("DefaultConnection")).Options;
            context = new VLSHMSContext(options);
            repository = new GenericRepository(context);
        }
        public async Task<SequenceResult> GenerateSequenceNumberAsync(string receiptType, string? resetBy = null)
        {
            try
            {
                var now = DateTime.Now;
                var sequence = await repository.GetQuery<SequenceGenerator>().FirstOrDefaultAsync(x => x.ReceiptType == receiptType);

                if (sequence == null)
                {
                    return new SequenceResult
                    {
                        Success = false,
                        Warning = $"{receiptType} sequence was not found."
                    };
                }

                string format;
                string datePart;
                string? warning = null;

                var reseedType = sequence.ReseedType?.Trim().ToUpperInvariant();
                var financialYearPeriod = reseedType == "YEARLY"
                    ? await EnsureFinancialYearPeriodAsync(now, sequence.FinYearCode)
                    : new SequencePeriod(now.Date, now.Date, now, reseedType ?? string.Empty, null);
                if (!financialYearPeriod.IsValid)
                {
                    return new SequenceResult
                    {
                        Success = false,
                        Warning = financialYearPeriod.Warning ?? "Financial year was not found."
                    };
                }

                warning = financialYearPeriod.Warning;

                switch (reseedType)
                {
                    case "YEARLY":
                        format = sequence.YearFormat ?? "YYNNNNNN";
                        datePart = now.ToString("yy");
                        break;
                    case "MONTHLY":
                        format = sequence.MonthFormat ?? "YYMMNNNNNN";
                        datePart = now.ToString("yyMM");
                        break;
                    case "DAILY":
                        format = sequence.DayFormat ?? "YYMMDDNNNNN";
                        datePart = now.ToString("yyMMdd");
                        break;
                    default:
                        return new SequenceResult
                        {
                            Success = false,
                            Warning = $"Unsupported reseed type : {reseedType}"
                        };
                }

                var resetReason = GetResetReason(sequence, financialYearPeriod, now, reseedType);
                if (!string.IsNullOrWhiteSpace(resetReason))
                {
                    var oldSeqNo = sequence.LastSeqNumber ?? 0;
                    await AddSeqLog(sequence, resetReason, oldSeqNo, now, resetBy);
                    sequence.LastSeqNumber = GetResetLastSeqNo(sequence);
                    sequence.LastSeqNoCreatedOn = now;
                    repository.Update(sequence);

                    if (financialYearPeriod.ShouldUpdateFinancialYear && financialYearPeriod.FinancialYear != null)
                    {
                        financialYearPeriod.FinancialYear.Frdt = financialYearPeriod.Start;
                        financialYearPeriod.FinancialYear.Todt = financialYearPeriod.End;
                        financialYearPeriod.FinancialYear.CreatedOn = now;
                        repository.Update(financialYearPeriod.FinancialYear);
                    }

                    await context.SaveChangesAsync();
                    warning = string.IsNullOrWhiteSpace(warning)
                        ? resetReason
                        : $"{warning} {resetReason}";
                }

                int nextSequenceNumber = Convert.ToInt32(sequence.LastSeqNumber ?? 0) + 1;
                int configuredWidth = format.Count(x => x == 'N');
                int requiredWidth = Math.Max(configuredWidth, nextSequenceNumber.ToString().Length);
                string sequencePart = nextSequenceNumber.ToString($"D{requiredWidth}");
                string generatedNumber = $"{sequence.Prefix}{datePart}{sequencePart}";

                return new SequenceResult
                {
                    Success = true,
                    Number = generatedNumber,
                    Warning = warning ?? string.Empty
                };
            }
            catch (Exception ex)
            {
                Log.Error($"Unable to generate sequence for {receiptType}", ex);
                return new SequenceResult
                {
                    Success = false,
                    Warning = ex.Message
                };
            }
        }

        private async Task<SequencePeriod> EnsureFinancialYearPeriodAsync(DateTime now, int? finYearCode)
        {
            var financialYear = await repository.GetQuery<FinYear>().FirstOrDefaultAsync(x => x.Code == finYearCode && x.Frdt.HasValue && x.Todt.HasValue);

            if (financialYear == null)
            {
                financialYear = await repository.GetQuery<FinYear>().FirstOrDefaultAsync(x => x.Id == 1 && x.Frdt.HasValue && x.Todt.HasValue);
            }

            if (financialYear == null)
            {
                return new SequencePeriod(now.Date, now.Date, now, "YEAR", $"Financial year {finYearCode} was not found.", false);
            }

            DateTime fromDate = financialYear.Frdt!.Value.Date;
            DateTime toDate = financialYear.Todt!.Value.Date;

            if (now.Date < fromDate || now.Date > toDate)
            {
                var newFromDate = now.Month >= 4
                    ? new DateTime(now.Year, 4, 1)
                    : new DateTime(now.Year - 1, 4, 1);
                var newToDate = newFromDate.AddYears(1).AddDays(-1);

                return new SequencePeriod(
                    newFromDate,
                    newToDate,
                    newFromDate,
                    "YEAR",
                    "Finicial Year us not updated, we are updating",
                    true,
                    financialYear,
                    true);
            }
            return new SequencePeriod(fromDate, toDate, fromDate, "YEAR", null, true, financialYear);
        }

        private static int GetResetLastSeqNo(SequenceGenerator sequence)
        {
            return int.TryParse(sequence.ResetLastSeqNo, out var resetSeqNo) ? resetSeqNo : 0;
        }

        private string? GetResetReason(SequenceGenerator sequence, SequencePeriod financialYearPeriod, DateTime now, string? reseedType)
        {
            var lastResetDate = sequence.LastSeqNoCreatedOn;

            switch (reseedType)
            {
                case "YEARLY":
                    if (financialYearPeriod.ShouldUpdateFinancialYear ||
                        !lastResetDate.HasValue ||
                        lastResetDate.Value.Date < financialYearPeriod.Start.Date ||
                        lastResetDate.Value.Date > financialYearPeriod.End.Date)
                    {
                        return "Reseeding sequence number because financial year changed: YEARLY.";
                    }
                    break;

                case "MONTHLY":
                    if (!lastResetDate.HasValue ||
                        lastResetDate.Value.Year != now.Year ||
                        lastResetDate.Value.Month != now.Month)
                    {
                        return "Reseeding sequence number because month changed: MONTHLY.";
                    }
                    break;

                case "DAILY":
                    if (!lastResetDate.HasValue || lastResetDate.Value.Date != now.Date)
                    {
                        return "Reseeding sequence number because day changed: DAILY.";
                    }
                    break;
            }

            return null;
        }

        public async Task<string> AddSeqLog(SequenceGenerator sequence, string reason, int previousLastSeqNumber, DateTime resetDate, string? resetBy)
        {
            try
            {
                var resetLog = new SequenceGeneratorResetHistory
                {
                    ReceiptType = sequence.ReceiptType,
                    ReseedType = sequence.ReseedType,
                    PreviousLastSeqNumber = previousLastSeqNumber,
                    ResetDate = resetDate,
                    ResetReason = reason,
                    ResetBy = resetBy,
                    CreatedOn = DateTime.Now
                };

                context.SequenceResetLogs.Add(resetLog);
                await context.SaveChangesAsync();

                return "Success";
            }
            catch (Exception ex)
            {
                return "Failed To Insert into SequenceResetLog" + ex.Message;
            }
        }

        public int ExtractSequenceNumber(string generatedNumber, string? format)
        {
            if (string.IsNullOrWhiteSpace(generatedNumber))
            {
                return 0;
            }

            var sequenceLength = format?.Count(c => c == 'N') ?? 0;
            if (sequenceLength <= 0 || generatedNumber.Length < sequenceLength)
            {
                var trailingNumber = Regex.Match(generatedNumber, @"(\d+)$").Value;
                return int.TryParse(trailingNumber, out var fallbackSequenceNumber) ? fallbackSequenceNumber : 0;
            }

            string sequenceText = generatedNumber[^sequenceLength..];

            return int.TryParse(sequenceText, out var sequenceNumber) ? sequenceNumber : 0;
        }

        public string? GetSequenceFormat(SequenceGenerator sequence)
        {
            return sequence.ReseedType?.Trim().ToUpperInvariant() switch
            {
                "YEARLY" => sequence.YearFormat,
                "MONTHLY" => sequence.MonthFormat,
                "DAILY" => sequence.DayFormat,
                _ => null
            };
        }
    }
}
