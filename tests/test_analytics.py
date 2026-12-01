from datetime import date
from decimal import Decimal

from analytics import daily_sales, movie_report
from booking import buy_tickets

GIULIA = 2
GIULIA_CREDIT_CARD = 1
UPCOMING_PROJECT_HAIL_MARY = 12
UPCOMING_CINEMA_PARADISO = 11


def report_by_title(conn):
    return {row["title"]: row for row in movie_report(conn)}


def test_revenue_counts_all_tickets_while_occupancy_uses_started_screenings(db):
    before = report_by_title(db)
    assert before["Cinema Paradiso"]["tickets_sold"] == 0
    assert before["Cinema Paradiso"]["revenue"] == Decimal("0.00")
    assert before["Cinema Paradiso"]["average_occupancy_percent"] is None

    hail_mary_before = before["Project Hail Mary"]
    assert hail_mary_before["average_occupancy_percent"] is not None

    buy_tickets(db, GIULIA, UPCOMING_CINEMA_PARADISO, GIULIA_CREDIT_CARD, 2)
    buy_tickets(db, GIULIA, UPCOMING_PROJECT_HAIL_MARY, GIULIA_CREDIT_CARD, 1)

    after = report_by_title(db)
    assert after["Cinema Paradiso"]["tickets_sold"] == 2
    assert after["Cinema Paradiso"]["revenue"] == Decimal("24.00")
    assert after["Cinema Paradiso"]["average_occupancy_percent"] is None

    hail_mary_after = after["Project Hail Mary"]
    assert hail_mary_after["tickets_sold"] == hail_mary_before["tickets_sold"] + 1
    assert hail_mary_after["revenue"] == hail_mary_before["revenue"] + Decimal("23.00")
    assert (
        hail_mary_after["average_occupancy_percent"]
        == hail_mary_before["average_occupancy_percent"]
    )


def test_a_movie_without_screenings_is_listed_with_zeros(db):
    with db.cursor() as cursor:
        cursor.execute(
            """
            INSERT INTO movie
                (title, release_date, running_time_minutes, original_language_id, description)
            VALUES ('Unscheduled Movie', '2020-01-01', 100, 1, 'A movie with no screenings.')
            """
        )

    unscheduled = report_by_title(db)["Unscheduled Movie"]
    assert unscheduled["screenings"] == 0
    assert unscheduled["tickets_sold"] == 0
    assert unscheduled["revenue"] == Decimal("0.00")
    assert unscheduled["average_occupancy_percent"] is None


def test_daily_sales_add_up_to_the_movie_report_and_include_new_purchases(db):
    sales_before = daily_sales(db)
    assert [row["day"] for row in sales_before] == sorted(row["day"] for row in sales_before)
    assert sum(row["revenue"] for row in sales_before) == sum(
        row["revenue"] for row in movie_report(db)
    )
    assert sum(row["tickets_sold"] for row in sales_before) == sum(
        row["tickets_sold"] for row in movie_report(db)
    )

    buy_tickets(db, GIULIA, UPCOMING_CINEMA_PARADISO, GIULIA_CREDIT_CARD, 2)

    today = daily_sales(db)[-1]
    assert today["day"] == date.today()
    revenue_before_today = sum(row["revenue"] for row in sales_before if row["day"] == date.today())
    assert today["revenue"] == revenue_before_today + Decimal("24.00")
