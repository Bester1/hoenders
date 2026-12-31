/**
 * delivery-schedule.js — loaded by index.html (admin) and customer-portal.html
 * before any script that reads the schedule. Declared with var so it is a
 * plain global and can never clash with another file's declarations.
 */

// 2026 and 2027 Delivery and Cut-off Schedule
// The variable still says 2026 because every screen reads it by that name.
// Month names repeat across the two years: match on the date, not the month.
//
// Nieuwoudt's own 2026 delivery schedule, taken from the spreadsheet Ansie
// sends out ("ADRIAAN  AFLEWERINGS 2026.xlsx", 12 Sept 2026). Read off that
// file, not from anyone's recollection.
//
// The table this replaces was wrong from May onward. It had every delivery on
// the LAST Saturday of the month when the rounds actually run on the FIRST,
// and it paired each month with the cutoff that belongs to the month after —
// so a September notice would have told customers the birds arrive on the
// 26th when the real date was 3 October. It also carried an April round that
// does not exist: the schedule jumps 28 March to 2 May.
//
// Every delivery is a Saturday. The 2026 cutoffs are Tuesdays except June (a
// Thursday); the 2027 ones fall on Wednesdays, Thursdays and Fridays.
// The December 2026 round comes from Bes himself, not from the spreadsheet.
//
// `tentative` marks a date that has not been fixed yet. Do not resolve one
// by guessing; ask.
var DELIVERY_SCHEDULE_2026 = [
    { month: 'January',   delivery: '2026-01-31', cutoff: '2026-01-13' },
    { month: 'February',  delivery: '2026-02-28', cutoff: '2026-02-10' },
    { month: 'March',     delivery: '2026-03-28', cutoff: '2026-03-10' },
    // No April round — 28 March goes straight to 2 May.
    { month: 'May',       delivery: '2026-05-02', cutoff: '2026-04-14' },
    { month: 'June',      delivery: '2026-06-06', cutoff: '2026-05-12' },
    { month: 'July',      delivery: '2026-07-04', cutoff: '2026-06-11' },
    { month: 'August',    delivery: '2026-08-01', cutoff: '2026-07-14' },
    { month: 'September', delivery: '2026-09-05', cutoff: '2026-08-11' },
    { month: 'October',   delivery: '2026-10-03', cutoff: '2026-09-15' },
    { month: 'November',  delivery: '2026-11-07', cutoff: '2026-10-13' },
    // Bes, 14 Nov 2026: his last round is Saturday 5 December, and he hands
    // the orders to Ansie around the 17th-18th. This replaces a guessed
    // "21 of 28 November" round that never ran for him. With it, orders
    // placed after 14 Nov fell outside the schedule entirely and could not be
    // matched to the invoice.
    { month: 'December',  delivery: '2026-12-05', cutoff: '2026-11-17' },
    // 2027, from the list Bes sent on 31 Dec 2026 (delivery / last order day).
    // There is no January round: the year starts on 6 February.
    { month: 'February',  delivery: '2027-02-06', cutoff: '2027-01-20' },
    { month: 'March',     delivery: '2027-03-06', cutoff: '2027-02-17' },
    { month: 'April',     delivery: '2027-04-03', cutoff: '2027-03-17' },
    { month: 'May',       delivery: '2027-05-01', cutoff: '2027-04-16' },
    { month: 'June',      delivery: '2027-06-05', cutoff: '2027-05-19' },
    { month: 'July',      delivery: '2027-07-03', cutoff: '2027-06-18' },
    { month: 'August',    delivery: '2027-08-07', cutoff: '2027-07-22' },
    { month: 'September', delivery: '2027-09-04', cutoff: '2027-08-19' },
    { month: 'October',   delivery: '2027-10-02', cutoff: '2027-09-17' },
    { month: 'November',  delivery: '2027-11-06', cutoff: '2027-10-21' },
    { month: 'December',  delivery: '2027-12-04', cutoff: '2027-11-17' }
];

// How long after a round's cutoff Bes still takes orders for it. He gives
// grace to about a week before the van goes (orders land after the stated
// cutoff every month), so an order belongs to the first delivery that is at
// least this many days after it was placed. One rule for every screen that
// asks "which delivery is this order for?".
var DELIVERY_GRACE_DAYS = 7;

/**
 * The delivery an order placed on `dateStr` (YYYY-MM-DD or ISO) belongs to,
 * or null when it is outside the schedule (before 2026, or after the last
 * round). Orders carry only their date, never a round, so this is derived.
 */
function deliveryRoundForDate(dateStr) {
    if (!dateStr) return null;
    var day = String(dateStr).slice(0, 10);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day)) return null;
    for (var i = 0; i < DELIVERY_SCHEDULE_2026.length; i++) {
        var r = DELIVERY_SCHEDULE_2026[i];
        var last = new Date(r.delivery + 'T00:00:00');
        last.setDate(last.getDate() - DELIVERY_GRACE_DAYS);
        var lastDay = last.getFullYear() + '-' + String(last.getMonth() + 1).padStart(2, '0') +
            '-' + String(last.getDate()).padStart(2, '0');
        if (day <= lastDay) {
            // Before the first round's window is last year's business.
            if (i === 0 && day < '2026-01-01') return null;
            return r;
        }
    }
    return null;
}
