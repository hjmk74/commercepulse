# CommercePulse import file guide

Data Imports supports CSV (`.csv`) and Excel (`.xlsx` / `.xls`). The first worksheet is used for Excel workbooks. Maximum upload size is 8 MB.

## Import Products

One row per product. Required columns:

| Column     | Required | Expected value                                |
| ---------- | -------- | --------------------------------------------- |
| `name`     | Yes      | Product name                                  |
| `category` | Yes      | Category name                                 |
| `price`    | Yes      | Number greater than or equal to zero          |
| `stock`    | Yes      | Whole number greater than or equal to zero    |
| `sku`      | No       | Product SKU; use a unique value when supplied |

Example:

```csv
name,sku,category,price,stock
Wireless Mouse,CP-MOU-001,Electronics,24.99,35
Cotton T-Shirt,CP-TSH-002,Clothing,14.50,50
```

## Import Orders / Sales

One row per product line. If an order contains multiple products, repeat the same `order_id` on each product row.

| Column           | Required | Expected value                                                                                        |
| ---------------- | -------- | ----------------------------------------------------------------------------------------------------- |
| `order_id`       | Yes      | Stable order reference                                                                                |
| `order_date`     | Yes      | Date such as `2026-12-30`                                                                             |
| `customer_name`  | Yes      | Customer full name                                                                                    |
| `customer_email` | No       | Customer email                                                                                        |
| `product_name`   | Yes      | Product name                                                                                          |
| `category`       | Yes      | Product category                                                                                      |
| `quantity`       | Yes      | Positive whole number                                                                                 |
| `unit_price`     | Yes      | Non-negative decimal number                                                                           |
| `status`         | No       | `completed`, `processing`, `shipped`, `cancelled`, `refunded`, or `returned`; defaults to `completed` |

Example:

```csv
order_id,order_date,customer_name,customer_email,product_name,category,quantity,unit_price,status
CP-ORD-001,2026-12-30,Sara Ahmed,sara@example.com,Wireless Mouse,Electronics,2,24.99,completed
CP-ORD-001,2026-12-30,Sara Ahmed,sara@example.com,Water Bottle,Accessories,1,18.00,completed
```

## Notes

- Column headers are detected case-insensitively; spaces, underscores and hyphens are treated equivalently.
- Invalid rows are excluded and shown in the preview.
- Duplicate product rows in one file are rejected.
- Importing an existing order number is skipped to avoid duplicating the order.
- Import operations are committed in a database transaction.
