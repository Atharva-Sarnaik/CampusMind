"""Run with Python 3, standard library only. Regenerates the campus shortlist."""
import csv, pathlib, urllib.request
url = 'https://raw.githubusercontent.com/avantifellows/India-education-data/main/extractions/nirf_2025_top_institutes_placement.csv'
path = pathlib.Path('placements.csv')
if not path.exists():
    urllib.request.urlretrieve(url, path)
# Hand-screened privately managed universities, including private deemed institutions.
keep = {11,14,16,22,23,29,31,33,35,36,40,43,45,46,48,52,58,67,71,76,80,84,87,89,98}
names = {23:'Amrita Vishwa Vidyapeetham (engineering school)',98:'Pandit Deendayal Energy University (formerly PDPU)'}
data = []
with path.open(encoding='utf-8-sig') as stream:
    for row in csv.DictReader(stream):
        if row['ranking_category'] != 'Engineering' or not row['type'].startswith('UG [4') or row['academic_year']!='2023-24':
            continue
        rank=int(row['nirf_rank'])
        if rank not in keep or (rank==67 and row['city']!='Chennai'):
            continue
        grads,placed=[int(float(row[k])) for k in ('graduating_on_time','students_placed')]
        quality=float(row['overall_score'])
        assert 0 <= placed <= grads
        data.append([names.get(rank,row['institute_name']),row['city'],row['state'],rank,grads,placed,quality,row['institute_name']])
assert len(set(r[3] for r in data))==len(data)==25
out=[]
for name,city,state,rank,g,p,q,raw in data:
    # Share of best observed value in this cohort, weighted by pilot priorities.
    parts=[round(w*v/max(r[i] for r in data),2) for i,w,v in [(4,45,g),(5,35,p),(6,20,q)]]
    out.append([round(sum(parts),2),name,city,state,rank,g,p,q,*parts,raw,url])
with open('universities.csv','w',newline='',encoding='utf-8-sig') as f:
    writer=csv.writer(f)
    writer.writerow(['Priority','Fit /100','University','Reporting city','State','NIRF Engineering 2025 rank','On-time grads 2023-24','Placed 2023-24','NIRF score','Reach /45','Interview volume /35','Institutional strength /20','Original record','Public source'])
    for i,r in enumerate(sorted(out,reverse=True),1):
        writer.writerow([i,*r])
        if i<=6: print(i,r[:-2])
