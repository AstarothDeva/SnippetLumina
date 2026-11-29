<?php

echo 'Admin: ' . password_hash('Admin123!', PASSWORD_DEFAULT) . '<br>';

echo 'Member One: ' . password_hash('Member123!', PASSWORD_DEFAULT) . '<br>';

echo 'Member Two: ' . password_hash('Member456!', PASSWORD_DEFAULT) . '<br>';

?>