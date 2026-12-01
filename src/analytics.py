def movie_report(conn):
    with conn.cursor(dictionary=True) as cursor:
        cursor.execute(
            """
            SELECT
                m.title,
                COUNT(s.id) AS screenings,
                COALESCE(SUM(s.tickets_sold), 0) AS tickets_sold,
                ROUND(
                    100
                    * AVG(CASE WHEN s.starts_at < NOW() THEN s.tickets_sold / t.max_occupancy END),
                    1
                ) AS average_occupancy_percent,
                SUM(COALESCE(r.revenue, 0)) AS revenue
            FROM movie m
            LEFT JOIN screening s ON s.movie_id = m.id
            LEFT JOIN theater t ON t.id = s.theater_id
            LEFT JOIN (
                SELECT screening_id, SUM(total_amount) AS revenue
                FROM purchase
                GROUP BY screening_id
            ) r ON r.screening_id = s.id
            GROUP BY m.id, m.title
            ORDER BY revenue DESC, m.title
            """
        )
        return cursor.fetchall()


def daily_sales(conn):
    with conn.cursor(dictionary=True) as cursor:
        cursor.execute(
            """
            SELECT
                DATE(purchased_at) AS day,
                SUM(num_tickets) AS tickets_sold,
                SUM(total_amount) AS revenue
            FROM purchase
            GROUP BY DATE(purchased_at)
            ORDER BY day
            """
        )
        return cursor.fetchall()
