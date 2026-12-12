import json

with open('D:/Scheme/other/Panchayat-Sahayika/public/samaj_kalyan_vibhag_clean_typed.json', 'r', encoding='utf-8') as f:
    schemes = json.load(f)

print(f'Total schemes: {len(schemes)}')

for scheme in schemes:
    if scheme.get('language') == ['kn']:
        scheme['language'] = ['en', 'kn']

with open('D:/Scheme/other/Panchayat-Sahayika/public/samaj_kalyan_vibhag_clean_typed.json', 'w', encoding='utf-8') as f:
    json.dump(schemes, f, ensure_ascii=False, indent=2)

print('Language fields updated successfully')

# Check for any remaining non-Karnataka source entries
karnataka_entries = [s for s in schemes if 'karnataka' in str(s.get('source', '')).lower()]
print(f'Karnataka entries found: {len(karnataka_entries)}')

lang_counts = {}
for scheme in schemes:
    lang = tuple(scheme['language'])
    lang_counts[lang] = lang_counts.get(lang, 0) + 1
print(f'Language distribution: {lang_counts}')