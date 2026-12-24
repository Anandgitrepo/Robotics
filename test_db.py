from backend.services.paper_service import get_all_papers


papers = get_all_papers()

print("All papers:")

for paper in papers:
    print(paper)