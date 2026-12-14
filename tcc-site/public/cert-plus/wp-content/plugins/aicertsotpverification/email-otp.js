jQuery(document).ready(function($) {
    // const ctx = document.getElementById('myChart').getContext('2d');
    // // Check for screen width
    // const isMobile = window.innerWidth <= 768;
    // // Define chart options
    // const chartOptions = {
    //     type: 'bar',
    //     data: {
    //         labels: ['Certifications', 'Experience', 'Skills', 'Contributions', 'Feedback'],
    //         datasets: [{
    //             data: [250, 200, 150, 100, 50],
    //             backgroundColor: ['#b1b1b1', '#b1b1b1', '#b1b1b1', '#b1b1b1', '#b1b1b1'],
    //             hoverBackgroundColor: ['#CFA935', '#CFA935', '#CFA935', '#CFA935', '#CFA935'],
    //             borderColor: 'none',
    //             borderWidth: 0,
    //             borderRadius: 7,
    //             barThickness: isMobile ? 35 : 50, // Adjust bar thickness for mobile view
    //         }]
    //     },
    //     options: {
    //         scales: {
    //             x: {
    //                 beginAtZero: true,
    //                 grid: {
    //                     display: false, // Hide grid lines
    //                 },
    //                 ticks: {
    //                     display: true, // Hide ticks
    //                     font: {
    //                         size: isMobile ? 14 : 16,
    //                         weight: isMobile ? 400 : '500',
    //                     },
    //                 },
    //             },
    //             y: {
    //                 beginAtZero: true,
    //                 grid: {
    //                     display: true, // Hide grid lines
    //                 },
    //                 ticks: {
    //                     display: true, // Hide ticks
    //                     font: {
    //                         size: isMobile ? 14 : 18,  // Adjust font size for mobile view
    //                         weight: isMobile ? 400 : 500, // Adjust font weight for mobile view
    //                     },
    //                 },
    //                 border: {
    //                     display: false, // Hide Y-axis line
    //                 }
    //             }
    //         },
    //         plugins: {
    //                 legend: {
    //                     display: false,
    //                 }
    //             },

    //         responsive: true
    //     }
    // };

    // // Create chart
    // new Chart(ctx, chartOptions);
    $('#send_otp').click(function() {
        var email = $('#email').val();
        if (!email) {
            alert("Please enter an email.");
            return;
        }

        $.ajax({
            url: emailOtpAjax.ajax_url,
            type: 'POST',
            data: {
                action: 'send_otp',
                email: email
            },
            success: function(response) {
                if (response.success) {
                    //alert(response.data.message);
                    // $('#otp_request_form').hide();
                    // $('#otp_verify_form').show();
                    $('#otp').val('');
                    $('#otp_error').hide();
                    $('#otpVerificationModal').modal('show');
                } else {
                    //alert(response.data.message);
                    if (response.data.show_popup) {
                        var myModal = new bootstrap.Modal(document.getElementById('exampleModalCentered'));
                        myModal.show(); // Show the modal if the email is not registered
                    }
                }
            }
        });
    });

    $('#verify_otp').click(function() {
        var email = $('#email').val();
        var otp = $('#otp').val();
        
        if (!otp) {
            //alert("Please enter the OTP.");
            $('#otp_error').show().text("Please enter the OTP.");
            return;
        }

        $.ajax({
            url: emailOtpAjax.ajax_url,
            type: 'POST',
            data: {
                action: 'verify_otp',
                email: email,
                otp: otp
            },
            success: function(response) {
                if (response.success) {
                    //alert(response.data.message);
                    // $("#otp_verify_form").fadeOut();
                    // $("#otp_request_form").fadeIn();
                    $('#otpVerificationModal').modal('hide'); // Hide modal on success
                    $("#otp").val("");
                    fetchAIScore(email);
                } else {
                    $('#otp_error').show().text(response.data.message);
                }
            }
        });

        // Function to fetch AI Score and update the chart
        function fetchAIScore(email) {
            $.ajax({
                url: emailOtpAjax.ajax_url,
                type: "POST",
                data: {
                    action: "get_ai_score",
                    email: email
                },
                beforeSend: function() {
                    console.log("Fetching AI Score...");
                },
                success: function(response) {
                    if (response.success) {
                        console.log("Data received:", response.data);
                        let scores = response.data;
                        let weights = { certifications: 0.25, experience: 0.3, skills: 0.2, contributions: 0.15, feedback: 0.1 };

                        if (!scores.certifications || !scores.experience || !scores.skills || !scores.contributions || !scores.feedback) {
                            $("#ai-score-section").fadeOut();
                            var myModal = new bootstrap.Modal(document.getElementById('exampleModalCentered1'));
                            myModal.show();
                            return;
                        }

                        let contributions = {
                            certifications: (scores.certifications * weights.certifications).toFixed(2),
                            experience: (scores.experience * weights.experience).toFixed(2),
                            skills: (scores.skills * weights.skills).toFixed(2),
                            contributions: (scores.contributions * weights.contributions).toFixed(2),
                            feedback: (scores.feedback * weights.feedback).toFixed(2)
                        };

                        let totalContribution = (
                            parseFloat(contributions.certifications) +
                            parseFloat(contributions.experience) +
                            parseFloat(contributions.skills) +
                            parseFloat(contributions.contributions) +
                            parseFloat(contributions.feedback)
                        ).toFixed(2);

                        $("#ai-score-section").fadeIn();
                        $("#certifications-score").text(scores.certifications);
                        $("#experience-score").text(scores.experience);
                        $("#skills-score").text(scores.skills);
                        $("#contributions-score").text(scores.contributions);
                        $("#feedback-score").text(scores.feedback);

                        $("#certifications-contribution").text(contributions.certifications);
                        $("#experience-contribution").text(contributions.experience);
                        $("#skills-contribution").text(contributions.skills);
                        $("#contributions-contribution").text(contributions.contributions);
                        $("#feedback-contribution").text(contributions.feedback);

                        $("#total-contribution").text(totalContribution);
                        $("#generated").text('Generated ' + scores.updateddate);
                        $("#name").text(scores.name);
                        $("#scoreimage").text(totalContribution);

                        updateChart(scores);

                        $("html, body").animate({
                            scrollTop: $("#ai-score-section").offset().top - 100
                        }, 800);
                    } else {
                        $("#ai-score-section").fadeOut();
                        var myModal = new bootstrap.Modal(document.getElementById('exampleModalCentered'));
                        myModal.show();
                    }
                },
                error: function() {
                    alert("An error occurred while fetching data.");
                }
            });
        }
        // Hide OTP error message when the modal is reopened
        $('#otpVerificationModal').on('shown.bs.modal', function () {
            $('#otp_error').hide();
            $('#otp').val('');
        });

        // Function to update the chart
        function updateChart(data) {
            const canvas = document.getElementById("myChart");
            //const ctx = canvas.getContext("2d");

            // if (window.myChart !== undefined) {
            //     window.myChart.destroy();
            // }

            // $("#myChart").remove();
            $(".ycies .col-11").append('<canvas id="myChart"></canvas>');
            const newCanvas = document.getElementById("myChart").getContext("2d");

            window.myChart = new Chart(newCanvas, {
                type: "bar",
                data: {
                    labels: ["Certifications", "Experience", "Skills", "Contributions", "Feedback"],
                    datasets: [{
                        data: [data.certifications, data.experience, data.skills, data.contributions, data.feedback],
                        backgroundColor: ["#b1b1b1", "#b1b1b1", "#b1b1b1", "#b1b1b1", "#b1b1b1"],
                        hoverBackgroundColor: ['#CFA935', '#CFA935', '#CFA935', '#CFA935', '#CFA935'],
                        borderRadius: 7,
                        barThickness: window.innerWidth <= 768 ? 35 : 50,
                    }]
                },
                options: { 
                    scales: {
                        x: {
                            beginAtZero: true,
                            grid: { display: false },
                            ticks: {
                                font: { size: window.innerWidth <= 768 ? 14 : 16, weight: window.innerWidth <= 768 ? 400 : '500' }
                            },
                        },
                        y: {
                            beginAtZero: true,
                            grid: { display: true },
                            ticks: {
                                font: { size: window.innerWidth <= 768 ? 14 : 18, weight: window.innerWidth <= 768 ? 400 : 500 }
                            },
                            border: { display: false }
                        }
                    },
                    plugins: { legend: { display: false } },
                    responsive: true 
                }
            });
        }
    });
});
