-- Synthetic data. Import Customers.csv as customers.
SELECT
  CASE
    WHEN days_since_order > 60 THEN 'Lapsed'
    WHEN orders >= 8 THEN 'Frequent'
    ELSE 'Occasional'
  END AS customer_group,
  COUNT(*) AS customers
FROM customers
GROUP BY 1
ORDER BY 2 DESC;
