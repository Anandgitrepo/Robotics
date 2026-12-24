from backend.database import get_connection


def create_paper(title, filename, file_path, pages, chunks):

    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        INSERT INTO papers
        (title, filename, file_path, pages, chunks)
        VALUES (%s, %s, %s, %s, %s)
        RETURNING id;
        """,
        (
            title,
            filename,
            file_path,
            pages,
            chunks
        )
    )

    paper_id = cur.fetchone()[0]

    conn.commit()

    cur.close()
    conn.close()

    return paper_id


def get_all_papers(page=1, limit=10):

    conn = get_connection()
    cur = conn.cursor()

    offset = (page - 1) * limit

    cur.execute(
        """
        SELECT id, title, filename, file_path, pages, chunks, uploaded_at
        FROM papers
        ORDER BY uploaded_at DESC
        LIMIT %s OFFSET %s;
        """,
        (
            limit,
            offset
        )
    )

    papers = cur.fetchall()

    cur.close()
    conn.close()

    return papers


def get_paper_by_id(paper_id):

    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT id, title, filename, file_path, pages, chunks, uploaded_at
        FROM papers
        WHERE id = %s;
        """,
        (paper_id,)
    )

    paper = cur.fetchone()

    cur.close()
    conn.close()

    return paper


def delete_paper_by_id(paper_id):

    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT file_path
        FROM papers
        WHERE id = %s;
        """,
        (paper_id,)
    )

    paper = cur.fetchone()

    if paper is None:
        cur.close()
        conn.close()
        return None

    file_path = paper[0]

    cur.execute(
        """
        DELETE FROM papers
        WHERE id = %s;
        """,
        (paper_id,)
    )

    conn.commit()

    cur.close()
    conn.close()

    return file_path

def get_paper_file_path(paper_id):

    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT file_path
        FROM papers
        WHERE id = %s;
        """,
        (paper_id,)
    )

    paper = cur.fetchone()

    cur.close()
    conn.close()

    if paper is None:
        return None

    return paper[0]

def paper_to_dict(paper):

    return {
        "id": paper[0],
        "title": paper[1],
        "filename": paper[2],
        "file_path": paper[3],
        "pages": paper[4],
        "chunks": paper[5],
        "uploaded_at": paper[6]
    }

def get_paper_statistics():

    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT
            COUNT(*),
            COALESCE(SUM(pages), 0),
            COALESCE(SUM(chunks), 0)
        FROM papers;
        """
    )

    statistics = cur.fetchone()

    cur.close()
    conn.close()

    return statistics

def search_papers(search_term, page=1, limit=10):

    conn = get_connection()
    cur = conn.cursor()

    offset = (page - 1) * limit

    search_pattern = f"%{search_term}%"

    cur.execute(
        """
        SELECT id, title, filename, file_path, pages, chunks, uploaded_at
        FROM papers
        WHERE title ILIKE %s
           OR filename ILIKE %s
        ORDER BY uploaded_at DESC
        LIMIT %s OFFSET %s;
        """,
        (
            search_pattern,
            search_pattern,
            limit,
            offset
        )
    )

    papers = cur.fetchall()

    cur.execute(
        """
        SELECT COUNT(*)
        FROM papers
        WHERE title ILIKE %s
           OR filename ILIKE %s;
        """,
        (
            search_pattern,
            search_pattern
        )
    )

    total_papers = cur.fetchone()[0]

    cur.close()
    conn.close()

    return papers, total_papers

def get_total_papers():

    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        SELECT COUNT(*)
        FROM papers;
        """
    )

    total_papers = cur.fetchone()[0]

    cur.close()
    conn.close()

    return total_papers

def update_paper_title(paper_id, title):

    conn = get_connection()
    cur = conn.cursor()

    cur.execute(
        """
        UPDATE papers
        SET title = %s
        WHERE id = %s
        RETURNING id, title, filename, file_path, pages, chunks, uploaded_at;
        """,
        (
            title,
            paper_id
        )
    )

    paper = cur.fetchone()

    conn.commit()

    cur.close()
    conn.close()

    return paper