document.addEventListener('DOMContentLoaded', function () {

    const fileInput = document.getElementById('s3-upload');
    const statusDiv = document.getElementById('upload-status');

    if (!fileInput) return;

    fileInput.addEventListener('change', async function () {

        const file = this.files[0];
        if (!file) return;

        // ✅ Allowed extensions
        const allowedTypes = [
            'video/mp4',
            'video/quicktime',
            'video/x-msvideo',
            'video/webm',
            'video/avi',
            'application/octet-stream'
        ];

        // ✅ Max size 500MB
        const maxSize = 500* 1024 * 1024;

        // ❌ Invalid type
        if (!allowedTypes.includes(file.type)) {
            statusDiv.innerHTML = "<span class='gfield_description validation_message gfield_validation_message' style='color:red;'> Invalid file type.</span>";
            fileInput.value = '';
            return;
        }

        // ❌ Invalid size
        if (file.size > maxSize) {
            statusDiv.innerHTML = "<span class='gfield_description validation_message gfield_validation_message' style='color:red;'>❌ File size exceeds 500 MB.</span>";
            fileInput.value = '';
            return;
        }

        statusDiv.innerHTML = "Uploading video...";

        try {

            const res = await fetch('/wp-json/s3/v1/upload-url', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({
                    file_name: file.name,
                    file_type: file.type,
                    form_id: gfS3Data.formId
                })
            });

            const data = await res.json();

            await fetch(data.upload_url, {
                method: 'PUT',
                headers: {
                    'Content-Type': file.type
                },
                body: file
            });

            const formId = gfS3Data.formId;;
            const fieldId = gfS3Data.hiddenFieldId;

            document.getElementById('s3_file_url').value = data.file_url;
            document.getElementById(`input_${formId}_${fieldId}`).value = data.file_url;

            console.log("✅ URL saved to GF field:", data.file_url);
            statusDiv.innerHTML = "<span style='color:green; font-size:13px;'>Video uploaded successfully</span>";

        } catch (err) {
            console.error(err);
            statusDiv.innerHTML = "<span class='gfield_description validation_message gfield_validation_message' style='color:red;'>Upload Failed</span>";
        }

    });

});