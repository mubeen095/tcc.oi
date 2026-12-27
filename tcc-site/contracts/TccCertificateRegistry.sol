// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * TCC certificate anchoring registry (Base L2).
 * Only hashes and timestamps are stored on-chain — never names, emails,
 * scores, or any personal data. Certificates are issued and revoked by the
 * TCC issuer wallet; the public /verify/ page cross-checks the on-chain record.
 */
contract TccCertificateRegistry {
    address public immutable owner;

    struct Record {
        bytes32 recordHash;
        uint64 anchoredAt;
        bool revoked;
        uint64 revokedAt;
    }

    mapping(bytes32 => Record) private _records;

    event CertificateAnchored(bytes32 indexed certKey, bytes32 recordHash, uint64 anchoredAt);
    event CertificateRevoked(bytes32 indexed certKey, uint64 revokedAt);

    error NotOwner();
    error InvalidKey();
    error InvalidHash();
    error AlreadyAnchored();
    error UnknownCertificate();
    error AlreadyRevoked();

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        if (msg.sender != owner) revert NotOwner();
        _;
    }

    function anchor(bytes32 certKey, bytes32 recordHash) external onlyOwner {
        if (certKey == bytes32(0)) revert InvalidKey();
        if (recordHash == bytes32(0)) revert InvalidHash();
        if (_records[certKey].recordHash != bytes32(0)) revert AlreadyAnchored();
        uint64 ts = uint64(block.timestamp);
        _records[certKey] = Record({
            recordHash: recordHash,
            anchoredAt: ts,
            revoked: false,
            revokedAt: 0
        });
        emit CertificateAnchored(certKey, recordHash, ts);
    }

    function revoke(bytes32 certKey) external onlyOwner {
        Record storage r = _records[certKey];
        if (r.recordHash == bytes32(0)) revert UnknownCertificate();
        if (r.revoked) revert AlreadyRevoked();
        uint64 ts = uint64(block.timestamp);
        r.revoked = true;
        r.revokedAt = ts;
        emit CertificateRevoked(certKey, ts);
    }

    function verify(bytes32 certKey)
        external
        view
        returns (bytes32 recordHash, uint64 anchoredAt, bool revoked, uint64 revokedAt)
    {
        Record storage r = _records[certKey];
        return (r.recordHash, r.anchoredAt, r.revoked, r.revokedAt);
    }
}
