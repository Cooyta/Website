-- Migration: Harden gift card access and add secure redemption RPC
-- Created: 2026-03-30

DROP POLICY IF EXISTS "Users can view own gift cards" ON gift_cards;

CREATE POLICY "Users can view own gift cards" ON gift_cards
  FOR SELECT
  USING (
    auth.uid() = purchaser_id
    OR auth.uid() = recipient_id
    OR (
      recipient_email IS NOT NULL
      AND lower(recipient_email) = lower(COALESCE(auth.jwt() ->> 'email', ''))
    )
  );

CREATE OR REPLACE FUNCTION redeem_gift_card(p_code text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_user_email text := lower(COALESCE(auth.jwt() ->> 'email', ''));
  v_gift_card gift_cards%ROWTYPE;
  v_wallet_result jsonb;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN jsonb_build_object('success', false, 'error', 'Authentication required');
  END IF;

  SELECT *
  INTO v_gift_card
  FROM gift_cards
  WHERE upper(code) = upper(trim(p_code))
  FOR UPDATE;

  IF NOT FOUND THEN
    RETURN jsonb_build_object('success', false, 'error', 'Gift card not found');
  END IF;

  IF v_gift_card.is_redeemed OR v_gift_card.current_balance <= 0 THEN
    RETURN jsonb_build_object('success', false, 'error', 'Gift card has already been redeemed');
  END IF;

  IF v_gift_card.expires_at IS NOT NULL AND v_gift_card.expires_at < now() THEN
    RETURN jsonb_build_object('success', false, 'error', 'Gift card has expired');
  END IF;

  IF v_gift_card.recipient_id IS NOT NULL AND v_gift_card.recipient_id <> v_user_id THEN
    RETURN jsonb_build_object('success', false, 'error', 'Gift card is assigned to another user');
  END IF;

  IF v_gift_card.recipient_id IS NULL
    AND v_gift_card.recipient_email IS NOT NULL
    AND lower(v_gift_card.recipient_email) <> v_user_email THEN
    RETURN jsonb_build_object('success', false, 'error', 'Gift card is assigned to another email address');
  END IF;

  v_wallet_result := process_wallet_transaction(
    v_user_id,
    'credit',
    v_gift_card.current_balance,
    'Gift card redemption',
    'gift_card',
    v_gift_card.id::text
  );

  IF COALESCE((v_wallet_result ->> 'success')::boolean, false) = false THEN
    RETURN COALESCE(v_wallet_result, jsonb_build_object('success', false, 'error', 'Wallet credit failed'));
  END IF;

  UPDATE gift_cards
  SET
    recipient_id = COALESCE(recipient_id, v_user_id),
    is_redeemed = true,
    redeemed_at = now(),
    current_balance = 0,
    updated_at = now()
  WHERE id = v_gift_card.id;

  RETURN jsonb_build_object(
    'success', true,
    'amount', v_gift_card.current_balance,
    'new_balance', (v_wallet_result ->> 'new_balance')::numeric
  );
END;
$$;

REVOKE ALL ON FUNCTION redeem_gift_card(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION redeem_gift_card(text) TO authenticated;
