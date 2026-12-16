# S & N Rentals · v2.2.0

## New in 2.2.0
- **Rent till: Rent / Retainer / Rent + retainer buttons.** Tap *Retainer* when a tenant pays the retainer: all of it is held (refundable at move-out) and rent is not touched. *Rent + retainer* keeps the old rule (retainer first, the rest rent).
- **Month paid for** on every rent payment (from month – to month, filled in by itself from the amount, can be changed) and the **date paid** stays as typed. Both show on the receipt, the WhatsApp message, the POS slip and the statement.
- **Edit entries** (new page): correct any rent payment, expense or banking entry (amount, date, house/tenant, month, type, method, reference). Cancel and restore. Every change is kept with who made it and when. Edit buttons also on receipts, statements and the expense till.
- **Blocks and houses**: *Houses & tenants → Add a block* (letter, name, colour, how many houses) and *Add a house* on each block. The dashboard picture, tills, books, charts, QR stickers and Excel all follow.
- **Expense kinds**: *Agency fees* and *Brokerage fee* added.
- **Backups** (Import, export & backup → 3 · Backups, directors only): download the full database now, a .json data backup, an Excel copy; download any backup the server kept; restore from a .json backup.
- **Excel template v2**: new *Blocks & houses* sheet; Payments have *Date paid*, *Month paid for (from/to)* and *Type*; Banking has *To (Bank / Owners)*. Old files still import. New import choice **Update: make the system match this file** (directors; the server keeps a backup first).
- The owner and director is **Sulaiman Galiwango**: on first start the first director login is renamed (PIN unchanged) and he is named on agreements. Change it in Setup.

## Updating an existing PythonAnywhere site
1. Replace the files in your site folder (e.g. `/home/lacadeapts/lacade-apartments`) with the files from this version (or `git pull`). Your data folder is not touched.
2. Web tab → **Reload**. Then log in as a director and press Ctrl+F5 once.
3. To load a corrected Excel file: Import, export & backup → *Update: make the system match this file* → choose the file → check the preview → Update.


Rental management for **Block A and Block B (5 houses each), plus any blocks you add**, managed by **S & N Rental Management**.
(Previously "Lacade Apartments". An existing Lacade database is used as it is and renamed on first start: nothing is lost.)

## What it does
- **Dashboard**: the estate as a picture (each house coloured by rent status), this month at a glance (rent collected, houses let, paid on time, tenant happiness), a 12-month rent record for every house, a 30-day rent calendar, "needs your attention" list, money charts, Block A vs Block B.
- **Rent till** with e-receipts for WhatsApp and the POS printer. Every receipt says **S & N Rental Management**.
- **Retainer rule**: the first payment keeps one month's rent as the retainer (refundable); the rest pays rent. Rent 100,000 and a first payment of 300,000 → 100,000 retainer + 2 months paid.
- **Agreements**: draft a tenancy agreement for a new tenant. House, rent, retainer and the months the first payment covers fill in by themselves. Make a **PDF with the logo**, then send it to the tenant's WhatsApp (a private link) or share the PDF file itself from the phone. Mark it signed.
- **Tenant Trust CV**: when a tenant leaves, a verified PDF: months lived, rent paid on time (e.g. 13/14), how the house was left, grade A–D, and a code + QR that any landlord can check at `/v/<code>`. Only with the tenant's consent.
- **Homes & moves**: when a tenant gives notice, the house is listed for other tenants who want to move, with **no broker fee**.
- **Split rent ("Rent now, pay small")**: the tenant pays in 2 parts; the funder pays the landlord the full rent now, so the block books get the whole month. The funder's name and fee are set in Setup.
- **Repair evidence**: tenants photograph a leak or broken bulb in the Tenant corner. The photo is stamped with the house, time and GPS; the server adds its own time and a SHA-256 fingerprint. Staff can also take move-in / move-out condition photos.
- **Voice reports**: the caretaker taps the microphone and speaks Luganda or English ("Olupya lwa A3 bali 50k"). The system writes it down, shows it in big letters, reads it back, and the report waits for a director or the company to approve it before it counts.
- **Reminders** on WhatsApp (3 days before, on the day, every 7 days while overdue), email buttons for tenants with an email address, and phone notifications for staff while the app is open or in the background.
- **Sign-out**: the app signs out by itself after 10 minutes without use (Setup), the server after 30 minutes, and no login lasts more than 12 hours. Sign out button at the top; a director can sign out every device at once (Setup).
- **My notepad (directors only, private)**: a colourful notepad on the phone and the computer. Type, or write and draw with a pen, finger or mouse (pen, highlighter, eraser, undo) on lined, squared or dotted paper in 7 colours. Mark what each page is for (to-do, idea, call, meeting, money, repair, urgent), pin, tick lists, search, bin (30 days), share or save as a picture. Write a time like "call the plumber about A3 tomorrow 9am" (also *enkya*, *leero*) and it offers to remind you; reminders ring inside the system with sound, a banner and a phone notification, with Done / Snooze. House numbers in a note open that tenant's account. A quick-note box sits on the dashboard and a pen button on every page. Only the director who wrote a note can see it.
- Credit & arrears, expense till, cash & bank, block books, feedback: as before. Excel import/export and backups: see *New in 2.2.0*.

Users: directors, the management company, and the **caretaker** (voice reports only). Tenants use the **Tenant corner** with no login: `https://YOURNAME.pythonanywhere.com/#tenant`.

## Your tenant list (keep it private)
Your GitHub repository is public, so tenants' names and phone numbers are **not** in this code.
They are in the separate file `SN_Rentals_tenant_list_PRIVATE.xlsx`. In the system: **Import & export → choose that file → Import now**.
If the rent or move-in date is empty, the tenant is added as "confirm details" (no rent counted, no reminders) until you confirm them in Houses & tenants.
Never upload that file to GitHub.

## Run on a computer
```
python server.py            # real system   -> http://localhost:8107
python server.py --demo     # practice copy -> http://localhost:8108  (fresh example data every start)
```
Practice PINs: Sulaiman Galiwango (director) **1111**, Director Aisha **2222**, S & N Rental Management **3333**, Caretaker **4444**. Change them in Setup.
In an existing system the caretaker is added with **no PIN**: a director sets one in Setup before the caretaker can log in.

## PythonAnywhere
WSGI configuration file (Web tab). The old `LACADE_DATA` name keeps working, so an existing setup needs no change:
```python
import os, sys
path = '/home/YOURNAME/sn-rentals'          # or your existing folder, e.g. /home/lacadeapts/lacade-apartments
if path not in sys.path:
    sys.path.insert(0, path)
os.environ['SN_DATA'] = '/home/YOURNAME/lacade-data'   # the folder that already holds your database
os.environ['SN_DEMO'] = '0'
os.environ['TZ'] = 'Africa/Kampala'
# optional:
# os.environ['SN_SUNBIRD_TOKEN'] = '...'    # Luganda speech-to-text for the caretaker (Sunbird AI)
# os.environ['SN_SMTP_HOST'] = 'smtp.gmail.com'; os.environ['SN_SMTP_PORT'] = '587'
# os.environ['SN_SMTP_USER'] = '...'; os.environ['SN_SMTP_PASS'] = '...'; os.environ['SN_SMTP_FROM'] = '...'
from wsgi import application
```
Then **Reload**. Tokens and passwords go only in this WSGI file, never in GitHub.

Free PythonAnywhere accounts can only call websites on PythonAnywhere's allowlist. If Luganda speech-to-text says it cannot reach `api.sunbird.ai`, ask PythonAnywhere to add it (allowlist request form) or use a paid account. Everything else works on a free account.

## Settings (environment variables)
| Name | Meaning | Default |
|---|---|---|
| `SN_DATA` (or `LACADE_DATA`) | folder for the database | `./data` |
| `SN_DEMO` (or `LACADE_DEMO`) | `1` = practice copy | `0` |
| `SN_IDLE_MIN` | server signs out a device unused this long | 30 |
| `SN_SESSION_HOURS` | longest a login lasts | 12 |
| `SN_SUNBIRD_TOKEN` | Sunbird AI token for Luganda/English speech-to-text | off |
| `SN_SMTP_HOST`, `SN_SMTP_PORT`, `SN_SMTP_USER`, `SN_SMTP_PASS`, `SN_SMTP_FROM` | email reminders | off |

## Good to know
- WhatsApp: receipts, reminders, agreements and Trust CVs open WhatsApp with the message (and a private PDF link) ready; you tap Send. Sending with no tap needs a WhatsApp Business API account or an SMS gateway.
- Notepad reminders ring while the system is open on a phone or computer (also in a background tab). Like other notifications, they cannot ring when every device has the system fully closed.
- Phone notifications show while the app is open or in the background; when the app is fully closed they need a push service, which is not included.
- Split rent with an outside financing company needs an agreement with that company first. Until then S & N Rental Management can fund plans itself.
- The agreement terms are a plain-language starting template (edit them in Setup). Have a lawyer read them once.
- Data: `data/sn_rentals.db` (or the existing `lacade_apartments.db`), a backup every day in `data/backups` (newest 60 kept); directors download them from Import, export & backup. Photos, voice notes and PDFs are stored in the same database.

## Files
```
server.py      the server (Python standard library only)
wsgi.py        entry point for PythonAnywhere
static/        the app: index.html, app.js, app.css, notepad.js + notepad.css (directors' notepad), pdf.js (PDF writer), qr.js (QR codes, MIT), xlsx.js (Excel), sw.js, img/, fonts/ (Poppins, OFL)
```
