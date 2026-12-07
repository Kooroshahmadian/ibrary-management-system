CREATE OR REPLACE FUNCTION calculate_user_fine(p_user_id BIGINT)
RETURNS NUMERIC
LANGUAGE plpgsql
STABLE
SET timezone = 'Asia/Tehran'
AS $$
DECLARE
last_payment TIMESTAMPTZ;
    total_fine NUMERIC;
    daily_fine CONSTANT NUMERIC := 10000;
BEGIN

SELECT MAX(created_at)
INTO last_payment
FROM fines
WHERE user_id = p_user_id;

SELECT COALESCE(
               SUM(
                       GREATEST(
                               0,
                               COALESCE(returned_at, NOW())::DATE
                -
                GREATEST(
                    due_at::DATE,
                    last_payment::DATE
                )
                       ) * daily_fine
               ),
               0
       )
INTO total_fine
FROM loans
WHERE user_id = p_user_id
  AND due_at < NOW();

RETURN total_fine;

END;
$$;